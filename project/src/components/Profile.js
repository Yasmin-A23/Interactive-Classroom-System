import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import ClassroomHeader from "./ClassroomHeader";
import { updateProfile } from "../Store/UserSlice"; 
import { Container, Card, CardBody, FormGroup, Label, Input, Button } from "reactstrap";

const Profile = () => {
  const dispatch = useDispatch();
  
  // 1. Grab the user object from Redux
  const user = useSelector((state) => state.users.user);

  // 2. Local states for Upload and Location
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [ip, setIp] = useState("");
  const [geoData, setGeoData] = useState(null);

  // 3. Fetch Location Data (Activity 11)
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const resIp = await axios.get("https://api.ipify.org?format=json");
        setIp(resIp.data.ip);
        
        const apiKey = "at_uOXz0BnMaIUkkcptNOybul1D2nCAI"; 
        const resGeo = await axios.get(`https://geo.ipify.org/api/v2/country,city?apiKey=${apiKey}&ipAddress=${resIp.data.ip}`);
        setGeoData(resGeo.data);
      } catch (err) {
        console.error("Location error:", err);
      }
    };
    fetchLocation();
  }, []);

  // 4. Handle file selection and instant preview
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile)); 
    }
  };

  // 5. Handle the upload to the server (Activity 09)
  const handleUpdate = async () => {
    if (!file) {
      alert("Please select a photo first!");
      return;
    }

    const formData = new FormData();
    formData.append("name", user.name); 
    formData.append("password", user.password);
    formData.append("file", file); 

    try {
      // Use user.name for the URL parameter as per your userSlice
      await dispatch(updateProfile({ name: user.name, formData }));
      alert("Profile Photo Updated Successfully!");
      setFile(null); // Clear the file state after success
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to update profile photo.");
    }
  };

  // 6. Determine which image to show (Preview > Uploaded > Placeholder)
  const currentImage = preview || (user?.profilePic 
    ? `http://localhost:5000/uploads/${user.profilePic}` 
    : "https://via.placeholder.com/150");

  return (
    <div className="app-container">
      <ClassroomHeader />
      <div className="profile-wrapper">
        <Container className="d-flex justify-content-center">
          <Card className="profile-card">
            <CardBody className="text-center">
              <h2 className="profile-title">User Profile</h2>
              
              {/* Profile Avatar Section */}
              <div className="profile-avatar-section">
                <img src={currentImage} alt="User" className="profile-avatar" />
                <label className="avatar-edit-icon">
                  <input type="file" onChange={handleFileChange} hidden />
                  <span>📷</span>
                </label>
              </div>

              {/* User Information Form */}
              <div className="profile-form mt-4">
                <FormGroup className="text-start">
                  <Label className="field-label">User Name</Label>
                  <Input 
                    type="text" 
                    value={user?.name || "Loading..."} 
                    readOnly 
                    className="profile-input" 
                  />
                </FormGroup>

                <FormGroup className="text-start">
                  <Label className="field-label">Password</Label>
                  <Input 
                    type="password" 
                    value={user?.password || ""} 
                    readOnly 
                    className="profile-input" 
                  />
                </FormGroup>

                {/* Location Box (Activity 11 Integration) */}
                <div className="location-box mt-4">
                  <div className="location-header">
                    <span className="location-dot"></span>
                    <strong>Current Location Details</strong>
                  </div>
                  {geoData ? (
                    <div className="location-content">
                      <p><strong>Country:</strong> {geoData.location.country}</p>
                      <p><strong>Region:</strong> {geoData.location.region}</p>
                      <p><strong>City:</strong> {geoData.location.city}</p>
                      <small className="text-muted">IP: {ip}</small>
                    </div>
                  ) : (
                    <p className="text-muted mt-2">Detecting location...</p>
                  )}
                </div>
              </div>

              <Button onClick={handleUpdate} className="btn-save-profile mt-4">
                Save Photo
              </Button>
            </CardBody>
          </Card>
        </Container>
      </div>
    </div>
  );
};

export default Profile;