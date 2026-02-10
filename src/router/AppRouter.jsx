import React from 'react'
import { createBrowserRouter } from 'react-router-dom';
import { Login } from '../components/pages/login/Login';

function AppRouter() {
    const router = createBrowserRouter([
        {
            path: "/login",
            element: <Login />,
        },
    ]);
}

export default AppRouter
