import { useEffect, useMemo, useRef, useState } from 'react';
import './MealPhotoPickerCard.css';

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
 * A glassmorphic card that lets the user either upload a meal photo from their device
 * or capture one from their camera. Includes a preview state and a placeholder
 * "Process" action for the next sprint task.
 *
 * Notes (web):
 * - Gallery upload does not require explicit permissions (browser file picker).
 * - Camera access requires user permission via `navigator.mediaDevices.getUserMedia`.
 *
 * @returns {import('react').JSX.Element}
 */
export default function MealPhotoPickerCard() {
  /** @type {[File|null, Function]} */
  const [imageFile, setImageFile] = useState(null);
  /** @type {[string|null, Function]} */
  const [previewUrl, setPreviewUrl] = useState(null);
  /** @type {[ImageMeta|null, Function]} */
  const [imageMeta, setImageMeta] = useState(null);
  const [error, setError] = useState('');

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
   * Placeholder process handler for Task 9.1.
   * Logs image readiness and best-effort metadata.
   */
  const handleProcess = () => {
    if (!imageFile || !imageMeta) return;
    console.log('Image ready for API', {
      filename: imageMeta.filename,
      source: imageMeta.source,
      mime: imageMeta.mime,
      sizeBytes: imageMeta.sizeBytes,
      width: imageMeta.width,
      height: imageMeta.height,
    });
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
          <img className="meal-photo-card__img" src={previewUrl} alt="Meal preview" />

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

          <div className="meal-photo-card__preview-actions">
            <button type="button" className="meal-photo-card__btn" onClick={handleProcess}>
              Process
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

