import { useContext, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Header from "./components/Header/Header.jsx";
import { AuthContext } from "./context/AuthProvider.jsx";
import { languages } from "./lib/translations";

import HomePage from "./pages/Home/HomePage.jsx";
import RegisterPage from "./pages/Register/RegisterPage.jsx";
import PlayPage from "./pages/Play/PlayPage.jsx";
import LoginPage from "./pages/Login/LoginPage.jsx";
import ProfilePage from "./pages/Profile/ProfilePage.jsx";
import TwoFactorPage from "./pages/TwoFactor/TwoFactorPage.jsx";
import Leaderboard from "./pages/LeaderBoard/LeaderBoard.jsx";
import Policy from "./components/PrivacyPolicy/Policy.jsx";
import TermsPage from "./components/TermsOfService/TermsPage.jsx";

const LANGUAGE_STORAGE_KEY = "site-language";

function ProtectedRoute({ isAllowed, isLoading, redirectTo, children }) {
	if (isLoading) {
		return null;
	}

	if (!isAllowed) {
		return <Navigate to={redirectTo} replace />;
	}

	return children;
}

function resolveInitialLanguage() {
	if (typeof window === "undefined") {
		return languages[0];
	}

	const savedCode = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);

	const savedLanguage = languages.find(
		(language) => language.code === savedCode,
	);

	return savedLanguage ?? languages[0];
}

export default function App() {
	const [selectedLanguage, setSelectedLanguage] = useState(
		resolveInitialLanguage,
	);

	const { status } = useContext(AuthContext);

	const isAuthenticated = status === "authenticated";

	const isLoadingAuth = status === "loading" || status === "idle";

	useEffect(() => {
		if (typeof window !== "undefined") {
			window.localStorage.setItem(
				LANGUAGE_STORAGE_KEY,
				selectedLanguage.code,
			);
		}
	}, [selectedLanguage]);

	return (
		<>
			<Header
				selectedLanguage={selectedLanguage}
				onSelectLanguage={setSelectedLanguage}
			/>

			<Routes>

			<Route
				path="/"
				element={

						<HomePage
							selectedLanguage={selectedLanguage}
						/>
				}
			/>

				<Route
					path="/register"
					element={
						<ProtectedRoute
							isAllowed={!isAuthenticated}
							isLoading={isLoadingAuth}
							redirectTo="/"
						>
							<RegisterPage selectedLanguage={selectedLanguage} />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/login"
					element={
						<ProtectedRoute
							isAllowed={!isAuthenticated}
							isLoading={isLoadingAuth}
							redirectTo="/"
						>
							<LoginPage selectedLanguage={selectedLanguage} />
						</ProtectedRoute>
					}
				/>

				<Route path="/two-factor" element={<TwoFactorPage />} />

				<Route
					path="/play"
					element={
						<PlayPage
							selectedLanguage={selectedLanguage}
							isAuthenticated={isAuthenticated}
						/>
					}
				/>

				<Route
					path="/profile"
					element={
						<ProtectedRoute
							isAllowed={isAuthenticated}
							isLoading={isLoadingAuth}
							redirectTo="/login"
						>
							<ProfilePage selectedLanguage={selectedLanguage} />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/leaderboard"
					element={
						<ProtectedRoute
							isAllowed={isAuthenticated}
							isLoading={isLoadingAuth}
							redirectTo="/"
						>
							<Leaderboard
								selectedLanguage={selectedLanguage}
							/>
						</ProtectedRoute>
					}
				/>
				<Route
					path="/PrivacyPolicy"
					element={<Policy selectedLanguage={selectedLanguage} />}
				/>
				<Route
					path="/terms"
					element={<TermsPage selectedLanguage={selectedLanguage} />}
				/>
				<Route
					path="*"
					element={
						<Navigate to="/" replace />
					}
				/>

			</Routes>
		</>
	);
}
