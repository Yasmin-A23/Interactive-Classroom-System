import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Thunks for API calls
export const loginStudent = createAsyncThunk("users/loginStudent", async (userData) => {
    const response = await axios.post("http://localhost:5000/api/login-student", userData);
    return response.data;
});

export const loginTeacher = createAsyncThunk("users/loginTeacher", async (userData) => {
    const response = await axios.post("http://localhost:5000/api/login-teacher", userData);
    return response.data;
});

export const updateProfile = createAsyncThunk("users/updateProfile", async (payload) => {
    const response = await axios.put(`http://localhost:5000/api/updateUserProfile/${payload.name}`, payload.formData);
    return response.data; 
});

// --- UPDATE 1: Check localStorage on startup ---
const savedUser = localStorage.getItem("loggedUser") 
    ? JSON.parse(localStorage.getItem("loggedUser")) 
    : null;

const userSlice = createSlice({
  name: "users",
  initialState: { 
    user: savedUser, // Use the saved user instead of null
    studentName: "Somaya",
    classes: [
      { id: 1, name: "Programming", teacher: "Dr. Furat" },
      { id: 2, name: "Mathematics", teacher: "Dr. Mohamed" },
      { id: 3, name: "Database", teacher: "Dr. Yasmeen" }
    ]
  },
  reducers: {
    // --- UPDATE 2: Clear localStorage on logout ---
    logout: (state) => {
      state.user = null;
      localStorage.removeItem("loggedUser");
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginStudent.fulfilled, (state, action) => {
        state.user = action.payload.user;
        // --- UPDATE 3: Save to localStorage on successful login ---
        localStorage.setItem("loggedUser", JSON.stringify(action.payload.user));
      })
      .addCase(loginTeacher.fulfilled, (state, action) => {
        state.user = action.payload.user;
        // --- UPDATE 3: Save to localStorage on successful login ---
        localStorage.setItem("loggedUser", JSON.stringify(action.payload.user));
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        // Also update localStorage so profile changes stick!
        localStorage.setItem("loggedUser", JSON.stringify(action.payload.user));
      });
  }
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;