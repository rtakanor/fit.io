def test_register_ok(client):
    # Makes a POST to api/register for thunder client testing later
    res = client.post(
        "/api/register",  # Endpoint register used 
        json={            # JSON sent
            "username": "newuser",
            "email": "newuser@example.com",
            "password": "Secret123!"
        }
    )

    assert res.status_code == 201  # 201 if created successfully 
    
