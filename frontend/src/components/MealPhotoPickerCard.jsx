import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import './MealPhotoPickerCard.css';

const API_BASE = 'http://localhost:5000';

/**
 * @typedef {Object} ImageMeta
 * @property {string} source One of: 'gallery' | 'camera'
 * @property {string} mime MIME type (e.g., 'image/jpeg')
 * @property {number} sizeBytes File size in bytes (best-effort)
 * @property {number} width Image width in pixels
 * @property {number} height Image height in pixels
 * @property {string} filename File name (best-effort)
 */

/**
 * @callback OnVisionMealSuggested
 * @param {Object} meal { food_name, calories, protein, carbs, fats }
 * @param {Object} meta { portion_description, confidence }
 */

/**
 * Upload or capture a meal photo, then POST /api/meals/analyze-image (see docs/cv-meal-photo-api.md).
 * Mapped macros are passed to the parent for the manual meal form (user verifies before save).
 *
 * @param {{ onVisionMealSuggested?: OnVisionMealSuggested }} props
 * @returns {import('react').JSX.Element}
 */
export default function MealPhotoPickerCard({ onVisionMealSuggested }) {
  /** @type {[File|null, Function]} */
  const [imageFile, setImageFile] = useState(null);
  /** @type {[string|null, Function]} */
  const [previewUrl, setPreviewUrl] = useState(null);
  /** @type {[ImageMeta|null, Function]} */
  const [imageMeta, setImageMeta] = useState(null);
  const [error, setError] = useState('');
  const [visionBusy, setVisionBusy] = useState(false);
  const [visionProgress, setVisionProgress] = useState(0);
  const [visionError, setVisionError] = useState('');

  const [cameraMode, setCameraMode] = useState(false);
  const [cameraPermissionDenied, setCameraPermissionDenied] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cameraReadyPollRef = useRef(null);
  const cameraTimeoutRef = useRef(null);

  const hasImage = Boolean(imageFile && previewUrl);

  const canUseCamera = useMemo(() => {
    return Boolean(navigator?.mediaDevices?.getUserMedia);
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Create a preview URL and compute dimensions.
   * @param {File} file
   * @param {'gallery'|'camera'} source
   */
  const setPreviewFromFile = (file, source) => {
    setError('');
    setVisionError('');
    setCameraPermissionDenied(false);

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setImageFile(file);
    setPreviewUrl(nextUrl);

    const img = new Image();
    img.onload = () => {
      setImageMeta({
        source,
        mime: file.type || 'image/*',
        sizeBytes: typeof file.size === 'number' ? file.size : 0,
        width: img.naturalWidth || img.width || 0,
        height: img.naturalHeight || img.height || 0,
        filename: file.name || 'meal-photo',
      });
    };
    img.onerror = () => {
      setImageMeta({
        source,
        mime: file.type || 'image/*',
        sizeBytes: typeof file.size === 'number' ? file.size : 0,
        width: 0,
        height: 0,
        filename: file.name || 'meal-photo',
      });
    };
    img.src = nextUrl;
  };

  /**
   * Validate image file selection (type/size).
   * @param {File} file
   * @returns {string} error message, or empty string if valid
   */
  const validateImageFile = (file) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    const maxBytes = 10 * 1024 * 1024; // 10MB

    if (!allowed.includes(file.type)) return 'Please upload a JPG, PNG, or WEBP image.';
    if (file.size > maxBytes) return 'Image is too large. Please use an image under 10MB.';
    return '';
  };

  /**
   * Reset the image selection and preview state.
   */
  const removeImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    setImageMeta(null);
    setError('');
    setVisionError('');
  };

  /**
   * Open the OS file picker for gallery upload.
   */
  const openGalleryPicker = () => {
    setError('');
    fileInputRef.current?.click();
  };

  /**
   * Handle gallery file selection.
   * @param {import('react').ChangeEvent<HTMLInputElement>} e
   */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    // allow re-selecting the same file by clearing input value
    e.target.value = '';
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setCameraMode(false);
    stopCamera();
    setPreviewFromFile(file, 'gallery');
  };

  /**
   * Start camera capture (requests permission in-browser).
   */
  const startCamera = async () => {
    setError('');
    setCameraPermissionDenied(false);
    setCameraReady(false);

    if (!canUseCamera) {
      setError('Camera is not supported in this browser.');
      return;
    }

    setCameraBusy(true);
    try {
      stopCamera();
      // Mount the camera UI first so the <video> ref exists before we attach the stream.
      setCameraMode(true);
      let stream;
      try {
        // Prefer an environment/back camera when available (phones/tablets).
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (innerErr) {
        const innerName = innerErr?.name || '';
        // If the constraint is not supported (common on some laptops),
        // fall back to "any available camera" like our console test.
        if (innerName === 'OverconstrainedError' || innerName === 'ConstraintNotSatisfiedError') {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw innerErr;
        }
      }
      streamRef.current = stream;
      // Wait until the <video> node is mounted, then attach stream and play.
      const v = await new Promise((resolve, reject) => {
        const startedAt = Date.now();
        const tick = () => {
          if (videoRef.current) return resolve(videoRef.current);
          if (Date.now() - startedAt > 1500) return reject(new Error('Video element not ready'));
          window.requestAnimationFrame(tick);
        };
        tick();
      });

      // Be explicit for better cross-browser behavior.
      v.muted = true;
      v.playsInline = true;
      v.srcObject = stream;

      // Wait until the browser has real dimensions for the stream.
      // This prevents "videoWidth=0" on fast clicks (common on laptops).
      await new Promise((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          v.onloadedmetadata = null;
          v.oncanplay = null;
          resolve();
        };
        v.onloadedmetadata = done;
        v.oncanplay = done;
        // Fallback: don't block forever if events don't fire.
        window.setTimeout(done, 1200);
      });

      await v.play();
      // Some browsers need a second nudge even after a user gesture.
      window.setTimeout(() => {
        v.play().catch(() => {});
      }, 250);

      // Some browsers report ready events but keep videoWidth/videoHeight at 0.
      // Poll briefly until dimensions are available, then enable Capture.
      if (cameraReadyPollRef.current) window.clearInterval(cameraReadyPollRef.current);
      if (cameraTimeoutRef.current) window.clearTimeout(cameraTimeoutRef.current);
      cameraReadyPollRef.current = window.setInterval(() => {
        const v = videoRef.current;
        if (!v) return;
        if ((v.videoWidth || 0) > 0 && (v.videoHeight || 0) > 0) {
          window.clearInterval(cameraReadyPollRef.current);
          cameraReadyPollRef.current = null;
          if (cameraTimeoutRef.current) window.clearTimeout(cameraTimeoutRef.current);
          cameraTimeoutRef.current = null;
          setCameraReady(true);
          setError('');
        }
      }, 200);
      cameraTimeoutRef.current = window.setTimeout(() => {
        const v = videoRef.current;
        const hasDims = Boolean((v?.videoWidth || 0) > 0 && (v?.videoHeight || 0) > 0);
        if (cameraReadyPollRef.current && !hasDims) {
          window.clearInterval(cameraReadyPollRef.current);
          cameraReadyPollRef.current = null;
          // If still not ready after a few seconds, keep Capture disabled and show guidance.
          setCameraReady(false);
          setError('Camera preview is not rendering. Check OS camera privacy settings or try Upload.');
        }
      }, 7000);
    } catch (err) {
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setCameraPermissionDenied(true);
      } else {
        setError('Could not access camera. Please try again or upload a photo.');
      }
      setCameraMode(false);
      setCameraReady(false);
    } finally {
      setCameraBusy(false);
    }
  };

  /**
   * Stop any active camera stream.
   */
  function stopCamera() {
    if (cameraReadyPollRef.current) {
      window.clearInterval(cameraReadyPollRef.current);
      cameraReadyPollRef.current = null;
    }
    if (cameraTimeoutRef.current) {
      window.clearTimeout(cameraTimeoutRef.current);
      cameraTimeoutRef.current = null;
    }
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      // Clear srcObject so browsers release it promptly
      videoRef.current.srcObject = null;
    }
    setCameraMode(false);
    setCameraReady(false);
  }

  /**
   * Capture current video frame to an image file and enter preview state.
   */
  const capturePhoto = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    let w = video.videoWidth || 0;
    let h = video.videoHeight || 0;
    if (!w || !h) {
      // Give the stream a moment in case the user clicked quickly.
      await new Promise((r) => window.setTimeout(r, 250));
      w = video.videoWidth || 0;
      h = video.videoHeight || 0;
      if (!w || !h) {
        setError('Camera still starting. Try again in a second.');
        return;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Could not capture image.');
      return;
    }
    ctx.drawImage(video, 0, 0, w, h);

    /** @type {Blob|null} */
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) {
      setError('Could not capture image.');
      return;
    }

    const file = new File([blob], `meal-${Date.now()}.jpg`, { type: blob.type || 'image/jpeg' });
    stopCamera();
    setPreviewFromFile(file, 'camera');
  };

  /**
   * Read file as raw base64 (no data URL prefix) for POST /api/meals/analyze-image.
   * @param {File} file
   * @returns {Promise<string>}
   */
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const r = reader.result;
        if (typeof r !== 'string') {
          reject(new Error('Could not read image.'));
          return;
        }
        const comma = r.indexOf(',');
        resolve(comma >= 0 ? r.slice(comma + 1) : r);
      };
      reader.onerror = () => reject(reader.error || new Error('Could not read image.'));
      reader.readAsDataURL(file);
    });

  const handleProcess = async () => {
    if (!imageFile || !imageMeta) return;
    const token = localStorage.getItem('authToken');
    if (!token) {
      setVisionError('Please log in to analyze a meal photo.');
      return;
    }

    setVisionError('');
    setVisionBusy(true);
    setVisionProgress(8);
    const progressTimer = window.setInterval(() => {
      setVisionProgress((prev) => {
        if (prev >= 92) return prev;
        return Math.min(92, prev + 6);
      });
    }, 350);
    try {
      const image_base64 = await fileToBase64(imageFile);
      const mime_type = imageFile.type || imageMeta.mime || 'image/jpeg';
      const { data } = await axios.post(
        `${API_BASE}/api/meals/analyze-image`,
        { image_base64, mime_type },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 120000,
        }
      );

      if (data.unrecognized) {
        setVisionError(data.message || 'No clear meal detected. Try another angle or add food manually.');
        return;
      }

      if (data.meal && onVisionMealSuggested) {
        setVisionProgress(100);
        onVisionMealSuggested(data.meal, {
          portion_description: data.portion_description || '',
          confidence: data.confidence || 'medium',
        });
      }
    } catch (err) {
      const status = err.response?.status;
      const code = err.response?.data?.error_code;
      const msg = err.response?.data?.error || err.message;

      if (status === 429 || code === 'rate_limit' || code === 'insufficient_quota') {
        if (code === 'insufficient_quota') {
          setVisionError(
            msg ||
              'OpenAI quota or billing: add credits or a payment method at platform.openai.com, then try again.'
          );
        } else {
          setVisionError(
            msg || 'Too many requests. Wait a minute and try again, or use a smaller image.'
          );
        }
      } else if (status === 504 || code === 'timeout') {
        setVisionError('The analysis took too long. Try a smaller image.');
      } else if (status === 503 || code === 'not_configured') {
        setVisionError('Meal vision is not configured on the server (missing API key).');
      } else if (status === 422) {
        setVisionError(msg || 'Could not read the model response. Try again.');
      } else if (status === 400) {
        setVisionError(msg || 'Invalid image data.');
      } else if (status === 502) {
        setVisionError(msg || 'Vision service error. Try again later.');
      } else if (err.code === 'ECONNABORTED') {
        setVisionError('Request timed out. Try again with a smaller image.');
      } else {
        setVisionError(msg || 'Something went wrong. Try again or enter the meal manually.');
      }
    } finally {
      window.clearInterval(progressTimer);
      setVisionBusy(false);
      window.setTimeout(() => setVisionProgress(0), 500);
    }
  };

  return (
    <section className="meal-photo-card fitio-glass">
      <div className="meal-photo-card__head">
        <div>
          <h2 className="meal-photo-card__title">Log from Photo</h2>
          <p className="meal-photo-card__sub">
            Upload a meal photo or take one now. You’ll confirm details before saving.
          </p>
        </div>
      </div>

      {!hasImage && (
        <div className="meal-photo-card__actions">
          <input
            ref={fileInputRef}
            className="meal-photo-card__file"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />

          <button type="button" className="meal-photo-card__btn" onClick={openGalleryPicker}>
            Upload from Gallery
          </button>

          <button
            type="button"
            className="meal-photo-card__btn meal-photo-card__btn--ghost"
            onClick={startCamera}
            disabled={!canUseCamera || cameraBusy}
          >
            {cameraBusy ? 'Opening Camera…' : 'Use Camera'}
          </button>
        </div>
      )}

      {cameraPermissionDenied && !hasImage && (
        <div className="meal-photo-card__permission">
          <h3>Permissions Required</h3>
          <p>
            Camera access is blocked. Please allow camera permission in your browser settings, or
            upload a photo instead.
          </p>
          <div className="meal-photo-card__permission-actions">
            <button type="button" className="meal-photo-card__btn" onClick={openGalleryPicker}>
              Upload from Gallery
            </button>
            <button
              type="button"
              className="meal-photo-card__btn meal-photo-card__btn--ghost"
              onClick={startCamera}
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {error && !hasImage && <div className="meal-photo-card__error">{error}</div>}

      {cameraMode && !hasImage && (
        <div className="meal-photo-card__camera">
          <video ref={videoRef} className="meal-photo-card__video" playsInline muted />
          <div className="meal-photo-card__camera-actions">
            <button
              type="button"
              className="meal-photo-card__btn"
              onClick={capturePhoto}
              disabled={!cameraReady}
              title={cameraReady ? 'Capture photo' : 'Starting camera…'}
            >
              {cameraReady ? 'Capture' : 'Starting…'}
            </button>
            <button
              type="button"
              className="meal-photo-card__btn meal-photo-card__btn--ghost"
              onClick={stopCamera}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {hasImage && (
        <div className="meal-photo-card__preview">
          <div className="meal-photo-card__img-wrap">
            <img className="meal-photo-card__img" src={previewUrl} alt="Meal preview" />
          </div>

          <div className="meal-photo-card__meta">
            <div className="meal-photo-card__meta-row">
              <span className="meal-photo-card__meta-label">Size</span>
              <span className="meal-photo-card__meta-val">
                {imageMeta?.sizeBytes ? `${Math.round(imageMeta.sizeBytes / 1024)} KB` : '—'}
              </span>
            </div>
            <div className="meal-photo-card__meta-row">
              <span className="meal-photo-card__meta-label">Dimensions</span>
              <span className="meal-photo-card__meta-val">
                {imageMeta?.width && imageMeta?.height ? `${imageMeta.width}×${imageMeta.height}` : '—'}
              </span>
            </div>
          </div>

          {visionError && <div className="meal-photo-card__error">{visionError}</div>}
          {visionBusy && (
            <div className="meal-photo-card__progress" role="status" aria-live="polite">
              <div className="meal-photo-card__progress-head">
                <span>Analyzing your meal photo...</span>
                <span>{visionProgress}%</span>
              </div>
              <div className="meal-photo-card__progress-track">
                <div
                  className="meal-photo-card__progress-fill"
                  style={{ width: `${visionProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="meal-photo-card__preview-actions">
            <button
              type="button"
              className="meal-photo-card__btn"
              onClick={handleProcess}
              disabled={visionBusy}
            >
              {visionBusy ? 'Analyzing…' : 'Process'}
            </button>
            <button
              type="button"
              className="meal-photo-card__btn meal-photo-card__btn--ghost"
              onClick={removeImage}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

