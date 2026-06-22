import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios'
import "bootstrap-icons/font/bootstrap-icons.css";

import JobOrder from './components/JobOrder';
import Reports from './components/Reports';

axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.withCredentials = true;

import {
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <JobOrder />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
    ],
  },
])


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
