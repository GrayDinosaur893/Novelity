import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./Components/Navbar";
import Login from "./Components/Login";
import Home from "./Components/Home";
import { Chapters, PageStats, Support } from "./Components/Placeholders";
import UploadNovel from "./Components/UploadNovel";
import UploadChapter from "./Components/UploadChapter";
// Public novel browsing pages — no login required!
import NovelList from "./Components/NovelList";
import NovelDetail from "./Components/NovelDetail";
import GlobalBackButton from "./Components/GlobalBackButton";
import UserProfile from "./Components/UserProfile";

// 1. This is a special component that acts like a guard for your private pages!
const ProtectedRoute = ({ children, isLoggedIn }) => {
    // If 'isLoggedIn' is false, we should redirect them to the login page.
    if (!isLoggedIn) {
        return <Navigate to="/login" />;
    }

    // MISTAKE FIX: You had `return <Navigate to="/" />` here.
    // That causes an infinite loop because this guard is already ON the "/" page!
    // Instead, we just want to "let them in" by returning the children (the Home page).
    return children; 
};

export default function App() {
    // 2. Here is a state variable you can use to track if the user is logged in
    // FIX: Initialize from sessionStorage so it survives page reloads!
    const [isLoggedIn, setIsLoggedIn] = useState(() => {
        return sessionStorage.getItem('isLoggedIn') === 'true';
    });

    // FIX: Whenever isLoggedIn changes (like when they log in), save it to sessionStorage.
    // sessionStorage is automatically cleared by the browser when the tab/app closes!
    useEffect(() => {
        sessionStorage.setItem('isLoggedIn', isLoggedIn);
    }, [isLoggedIn]);

    // Check if the currently logged in user is the admin
    const userEmail = sessionStorage.getItem('userEmail');
    const isAdmin = isLoggedIn && userEmail === 'admin@novelreader.com';

    return(
        <>
            {/* FIX: Always render Navbar, but pass isLoggedIn and isAdmin so it can hide/show the correct buttons! */}
            <Navbar isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
            {/* The global back button appears below the navbar */}
            <GlobalBackButton />
            
            <Routes>
                {/* 3. We wrapped Home in the ProtectedRoute guard! */}
                <Route 
                    path="/" 
                    element={
                        <ProtectedRoute isLoggedIn={isLoggedIn}>
                            <Home />
                        </ProtectedRoute>
                    } 
                />
                
                {/* 4. We pass the setIsLoggedIn function as a prop to the Login component here */}
                <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
                
                <Route path="/chapters" element={<Chapters />} />
                <Route path="/page_stats" element={<PageStats />} />
                <Route path="/support" element={<Support />} />

                {/* PUBLIC novel routes — no login needed! */}
                <Route path="/novels" element={<NovelList />} />
                <Route path="/novels/:novelId" element={<NovelDetail />} />

                {/* USER PROFILE — protected: must be logged in */}
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute isLoggedIn={isLoggedIn}>
                            <UserProfile />
                        </ProtectedRoute>
                    }
                />

                {/* Upload Novel — protected: must be logged in */}
                <Route
                    path="/upload/novel"
                    element={
                        <ProtectedRoute isLoggedIn={isLoggedIn}>
                            <UploadNovel />
                        </ProtectedRoute>
                    }
                />

                {/* Upload Chapter — protected: uses :novelId from the URL via useParams */}
                <Route
                    path="/upload/novel/:novelId/chapter"
                    element={
                        <ProtectedRoute isLoggedIn={isLoggedIn}>
                            <UploadChapter />
                        </ProtectedRoute>
                    }
                />

                {/* Shortcut route for the Navbar's Upload Chapter link */}
                <Route
                    path="/upload/chapter"
                    element={
                        <ProtectedRoute isLoggedIn={isLoggedIn}>
                            <UploadChapter />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </>
    )
}
