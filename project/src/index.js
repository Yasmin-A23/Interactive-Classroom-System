import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { Provider } from 'react-redux'; // 1. Import Provider
import store from "./Store/Store"; // 2. Import the store
import { BrowserRouter } from 'react-router-dom'; // 3. Import BrowserRouter  
import LectureScreen from './components/LectureScrean';
import Footer from './components/Footer';
import ClassroomHeader from './components/ClassroomHeader';
import 'bootstrap/dist/css/bootstrap.min.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <React.StrictMode>
      <BrowserRouter> 
      <App/>
      </BrowserRouter>
    </React.StrictMode>
  </Provider>
);

reportWebVitals();
