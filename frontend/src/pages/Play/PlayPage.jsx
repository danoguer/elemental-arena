import "./PlayPage.css";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { translations } from "../../lib/translations";
import {
	GAME_FRONTEND_ORIGIN,
	gameFrontendUrl,
} from "../../lib/serviceOrigins";
import { AuthContext } from "../../context/AuthProvider.jsx";
import { listenForLastMatch } from "../../api/Match/LastMatch.js";
import { listenForGameProfileRequest } from "../../api/Match/GameProfile.js";
import { sendMatchResult } from "../../api/Match/SendMatch.js";

import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import config from "../../../../game-service/public/config/config.json";

const GAME_WIDTH = config.server.windowWidth + 300;
const GAME_HEIGHT = config.server.windowHeight;

async function checkGameReachable() {
	// no-cors avoids failing on missing CORS headers; a thrown error still
	// means nothing is listening on the published game frontend origin.
	await fetch(GAME_FRONTEND_ORIGIN, {
		mode: "no-cors",
		signal: AbortSignal.timeout(5000),
	});
}

function renderLaunchButtons({
	onLaunchRegular,
	onLaunchOffline,
	isAuthenticated,
	currentTranslations,
	selectedMode,
}) {
	return (
		<div className="PlayLaunchButtons">
			<button
				type="button"
				className={`PlayLaunchButton ${selectedMode === "regular" ? "PlayLaunchButton--active" : ""}`}
				onClick={onLaunchRegular}
			>
				{currentTranslations.playOnline}
			</button>
			<button
				type="button"
				className={`PlayLaunchButton ${selectedMode === "offline" ? "PlayLaunchButton--active" : ""}`}
				onClick={onLaunchOffline}
			>
				{currentTranslations.playOffline}
			</button>
			{!isAuthenticated && (
				<p className="PlayAuthHint">{currentTranslations.playOnlineAuthRequired}</p>
			)}
		</div>
	);
}

function renderGameFrame({ gameSrc, currentTranslations }) {
	return (
		<div
			className="GameFrame"
			style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
		>
			{gameSrc ? (
				<iframe
					title="Transcendence Game"
					src={gameSrc}
					className="GameFrameIFrame"
					allow="fullscreen"
				/>
			) : (
				<div className="GameFramePlaceholder">
					<span className="PlaceholderGlyph" aria-hidden="true">✦</span>
					<span>{currentTranslations.ctaTitle}</span>
				</div>
			)}
		</div>
	);
}

export default function PlayPage({ selectedLanguage, isAuthenticated }) {
	const currentTranslations = translations[selectedLanguage.code];
	const navigate = useNavigate();
	const [gameSrc, setGameSrc] = useState("");
	const [gameError, setGameError] = useState("");
	const [selectedMode, setSelectedMode] = useState("");
	const { user } = useContext(AuthContext);
	useEffect(() => {
		if (!isAuthenticated) {
			return undefined;
		}

		return listenForGameProfileRequest(() => user);
	}, [isAuthenticated, user]);

	useEffect(() => {
		if (!isAuthenticated) {
			return undefined;
		}

		return listenForLastMatch(async (result) => {
			// console.log("Last match result received from game:", result);

			try {
				await sendMatchResult(result);
				// console.log("Match result sent to backend:", response);
			} catch (error) {
				console.error("Could not send match result to backend:", error);
			}
		});
	}, [isAuthenticated]);

	async function launchGame(mode) {
		if (mode === "regular" && !isAuthenticated) {
			navigate("/register");
			return;
		}

		setGameError("");
		try {
			await checkGameReachable();
			setSelectedMode(mode);
			setGameSrc(
				gameFrontendUrl(
					mode === "offline" ? "/?mode=offline" : "/",
					user?.username ?? user?.name,
				),
			);
		} catch {
			setGameError(
				`Could not reach the game frontend at ${GAME_FRONTEND_ORIGIN}. Set VITE_GAME_FRONTEND_ORIGIN in frontend/.env to the published host and port.`,
			);
		}
	}

	return (
		<PageBackground>
			<div className="PlayPage">
				<header className="PlayHeader">
					<div>
						<p className="PlayEyebrow">ELEMENTAL ARENA</p>
						<h1>{currentTranslations.navPlay}</h1>
					</div>
					<p className="PlayDescription">{currentTranslations.heroSubtitle}</p>
				</header>
				{renderLaunchButtons({
					onLaunchRegular: () => launchGame("regular"),
					onLaunchOffline: () => launchGame("offline"),
					isAuthenticated,
					currentTranslations,
					selectedMode,
				})}
				{gameError && <p className="GameErrorText">{gameError}</p>}
				<section className="PlayStage">
					<div className="PlayStageHeader">
						<span className="PlayStageTitle">Elemental Arena</span>
						<span
							className={`PlayStageStatus ${gameSrc ? "PlayStageStatus--active" : ""}`}
							aria-label={
								gameSrc
									? selectedMode === "offline"
										? currentTranslations.playOffline
										: currentTranslations.playOnline
									: currentTranslations.ctaTitle
							}
						>
							<span aria-hidden="true" />
							{gameSrc &&
								(selectedMode === "offline"
									? currentTranslations.playOffline
									: currentTranslations.playOnline)}
						</span>
					</div>
					{renderGameFrame({ gameSrc, currentTranslations })}
				</section>
			</div>
		</PageBackground>
	);
}
