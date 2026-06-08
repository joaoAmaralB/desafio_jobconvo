import { createBrowserRouter } from "react-router"

import Login from "./pages/Login"
import Home from "./pages/Home"
import Applications from "./pages/Applications"
import Account from "./pages/Account"
import ProtectedLayout from "./layouts/ProtectedLayout"
import SignUp from "./pages/SignUp"
import { PublicLayout } from "./layouts/PublicLayout"
import Application from "./pages/Application"
import JobPosting from "./pages/JobPosting"
import JobPostings from "./pages/JobPostings"
import LandingPage from "./pages/LandingPage"

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <SignUp />,
      },
    ],
  },
  {
    element: <ProtectedLayout />,
    children: [
      {
        path: "/home",
        element: <Home />,
      },
      {
        path: "/postings",
        element: <JobPostings />,
      },
      {
        path: "/postings/:id",
        element: <JobPosting />,
      },
      {
        path: "/applications",
        element: <Applications />,
      },
      {
        path: "/applications/:id",
        element: <Application />,
      },
      {
        path: "/account",
        element: <Account />,
      },
    ],
  },
])
