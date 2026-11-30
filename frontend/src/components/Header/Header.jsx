import "./Header.css";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthProvider.jsx";
import { languages, translations } from "../../lib/translations";
import FriendPanel from "../Friends/FriendPanel.jsx";

const navLinksOn = [
	{ href: "/", key: "navHome" },
	{ href: "/profile", key: "navProfile" },
	{ href: "/play", key: "navPlay" },
	{ href: "/leaderboard", key: "navLeaderboard" },
];

const navLinksOff = [
	{ href: "/", key: "navHome" },
	{ href: "/leaderboard", key: "navLeaderboard" },
	{ href: "/login", key: "navLogin" },
	{ href: "/register", key: "navRegister" },
];

function LanguageSwitcher({ selectedLanguage, onSelect }) {
	const [showLanguages, setShowLanguages] = useState(false);
	const menuRef = useRef(null);

	useEffect(() => {
		function handleOutsideClick(event) {
			if (menuRef.current && !menuRef.current.contains(event.target)) {
				setShowLanguages(false);
			}
		}

		document.addEventListener("mousedown", handleOutsideClick);
		return () =>
			document.removeEventListener("mousedown", handleOutsideClick);
	}, []);

	function handleSelect(language) {
		onSelect(language);
		setShowLanguages(false);
	}

	return (
		<div className="LanguageSwitcher" ref={menuRef}>
			<button
				className="LanguageButton"
				type="button"
				onClick={() => setShowLanguages((prev) => !prev)}
				aria-expanded={showLanguages}
				aria-haspopup="menu"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					focusable="false"
					className="LanguageButton__icon"
				>
					<path
						strokeLinejoin="round"
						d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"
					/>
				</svg>
				<span>{selectedLanguage.title}</span>
				<span className="LanguageButton__chevron" aria-hidden="true">
					▾
				</span>
			</button>

			{showLanguages && (
				<div
					className="LanguageMenu"
					role="menu"
					aria-label="Choose language"
				>
					{languages.map((language) => (
						<button
							key={language.code}
							type="button"
							className={`LanguageMenuItem ${
								selectedLanguage.code === language.code
									? "LanguageMenuItem--active"
									: ""
							}`}
							onClick={() => handleSelect(language)}
							role="menuitemradio"
							aria-checked={
								selectedLanguage.code === language.code
							}
						>
							{language.title}
						</button>
					))}
				</div>
			)}
		</div>
	);
}

function LogoutButton({ selectedLanguage, onLogout })
{
	const navigate = useNavigate();
	const currentTranslations = translations[selectedLanguage.code];

	async function handleLogout() {
		await onLogout();
		navigate("/login");
	}

	return (
		<button type="button" className="LogoutButton" onClick={handleLogout}>
			{currentTranslations.navLogout}
		</button>
	);
}

export default function Header({ selectedLanguage, onSelectLanguage }) {
	const location = useLocation();
	const currentPath = `${location.pathname}${location.search}${location.hash}`;
	const currentTranslations = translations[selectedLanguage.code];
	const { status, logout } = useContext(AuthContext);

	const isLogIn = status === "authenticated";

	const navLinks = isLogIn ? navLinksOn : navLinksOff;
	return (
		<header className="header">
			<div className="header__inner">
				<div>
					<Link to="/" className="ft_transcendence">
						Elemental Arena
					</Link>
				</div>
				<nav className="header__nav">
					{navLinks.map((link) => (
						<Link
							key={link.href}
							to={link.href}
							className={`navLink ${
								currentPath === link.href
									? "navLink--active"
									: ""
							}`}
						>
							{currentTranslations[link.key]}
						</Link>
					))}
				</nav>
				<LanguageSwitcher
					selectedLanguage={selectedLanguage}
					onSelect={onSelectLanguage}
				/>
				{isLogIn && <FriendPanel selectedLanguage={selectedLanguage} />}
				{isLogIn && (
					<LogoutButton
						selectedLanguage={selectedLanguage}
						onLogout={logout}
					/>
				)}
			</div>
		</header>
	);
}
