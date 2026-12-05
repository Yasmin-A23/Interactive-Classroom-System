import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// Thunks for API calls
export const loginStudent = createAsyncThunk("users/loginStudent", async (userData) => {
    const response = await axios.post("http://127.0.0.1:5001/api/login-student", userData);
    return response.data;
});

export const loginTeacher = createAsyncThunk(
  "users/loginTeacher",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:5001/api/login-teacher",
        userData
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
        "Unable to login. Please try again."
      );
    }
  }
);

export const updateProfile = createAsyncThunk("users/updateProfile", async (payload) => {
    const response = await axios.put(`http://127.0.0.1:5001/api/updateUserProfile/${payload.name}`, payload.formData);
    return response.data; 
});

// --- UPDATE 1: Check sessionStorage on startup ---
localStorage.removeItem("loggedUser");

let savedUser = null;

try {
  if (sessionStorage.getItem("teacherToken")) {
    savedUser = JSON.parse(
      sessionStorage.getItem("loggedUser")
    );
  }
} catch {
  sessionStorage.removeItem("loggedUser");
  sessionStorage.removeItem("teacherToken");
}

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
    // --- UPDATE 2: Clear sessionStorage on logout ---
    logout: (state) => {
  state.user = null;

  sessionStorage.removeItem("loggedUser");

  sessionStorage.removeItem("teacherToken");
  sessionStorage.removeItem("selectedCourseId");
},

  },
  extraReducers: (builder) => {
    builder
      .addCase(loginStudent.fulfilled, (state, action) => {
        state.user = action.payload.user;
        // --- UPDATE 3: Save to sessionStorage on successful login ---
        sessionStorage.setItem("loggedUser", JSON.stringify(action.payload.user));
      })
.addCase(loginTeacher.fulfilled, (state, action) => {
  state.user = action.payload.user;

  // Clear the previous course selection
  sessionStorage.removeItem("selectedCourseId");

  sessionStorage.setItem(
    "loggedUser",
    JSON.stringify(action.payload.user)
  );

  sessionStorage.setItem(
    "teacherToken",
    action.payload.token
  );
})

      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
        // Also update sessionStorage so profile changes stick!
        sessionStorage.setItem("loggedUser", JSON.stringify(action.payload.user));
      });
  }
});

export const { logout } = userSlice.actions;
export default userSlice.reducer;