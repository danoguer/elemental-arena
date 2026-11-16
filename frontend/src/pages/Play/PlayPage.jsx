import "./PlayPage.css";
import { useContext, useEffect, useState } from "react";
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
	offlineOnly,
}) {
	return (
		<div className="PlayLaunchButtons">
			{!offlineOnly && (
				<button
					type="button"
					className="PlayLaunchButton"
					onClick={onLaunchRegular}
				>
					Launch Regular Game
				</button>
			)}
			<button
				type="button"
				className="PlayLaunchButton"
				onClick={onLaunchOffline}
			>
				Launch Offline Game
			</button>
		</div>
	);
}

function renderGameFrame({ gameSrc }) {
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
					Press a launch button to start the game inside this frame.
				</div>
			)}
		</div>
	);
}

export default function PlayPage({ selectedLanguage, isAuthenticated }) {
	const currentTranslations = translations[selectedLanguage.code];
	const [gameSrc, setGameSrc] = useState("");
	const [gameError, setGameError] = useState("");
	const { user } = useContext(AuthContext);
	const offlineOnly = !isAuthenticated;

	useEffect(() => {
		if (offlineOnly) {
			return undefined;
		}

		return listenForGameProfileRequest(() => user);
	}, [offlineOnly, user]);

	useEffect(() => {
		if (offlineOnly) {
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
	}, [offlineOnly]);

	async function launchGame(mode) {
		setGameError("");
		try {
			await checkGameReachable();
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
				<h1>{currentTranslations.navPlay}</h1>
				<p> </p>
				{renderLaunchButtons({
					onLaunchRegular: () => launchGame("regular"),
					onLaunchOffline: () => launchGame("offline"),
					offlineOnly,
				})}
				{gameError && <p className="GameErrorText">{gameError}</p>}
				{renderGameFrame({ gameSrc })}
			</div>
		</PageBackground>
	);
}
