import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./UserSlice";

const store = configureStore({
  reducer: {
    // This MUST be "users" because your code calls useSelector((state) => state.users.user)
    users: userReducer, 
  },
});

export default store;