import { useState } from "react";
import { Link } from "react-router-dom";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import Footer from "../../components/Footer/Footer.jsx";
import "./HomePage.css";

import MoulerGif from "../../../images/crystal_mauler.gif";
import FireKnightGif from "../../../images/fire_knight.gif";
import WaterPriestessGif from "../../../images/water_priestess.gif";
import GroundMonkGif from "../../../images/ground_monk.gif";
import LeafGif from "../../../images/leaf.gif";
import MetalGif from "../../../images/metal.gif";

const FIGHTER_IMAGES = [
	MoulerGif,
	FireKnightGif,
	WaterPriestessGif,
	GroundMonkGif,
	LeafGif,
	MetalGif,
];

function renderHeroSection(
	currentTranslations,
	selectedFighterIndex,
	isExpanded,
) {
	const featuredFighter =
		currentTranslations.fighters[selectedFighterIndex] ??
		currentTranslations.fighters[0];

	return (
		<section className="HeroSection">
			<div className="HeroCopy">
				<p className="HeroEyebrow">
					<span className="HeroEyebrowMark" aria-hidden="true">✦</span>
					Elemental Arena
				</p>
				<h1 className="HeroTitle">{currentTranslations.heroTitle}</h1>
				<p className="HeroSubtitle">{currentTranslations.heroSubtitle}</p>
				<div className="HeroActions">
					<Link to="/play" className="HeroButton">
						{currentTranslations.heroButton}
						<span aria-hidden="true">↗</span>
					</Link>
					<Link to="/leaderboard" className="HeroSecondaryButton">
						{currentTranslations.navLeaderboard}
					</Link>
				</div>
				<div className="HeroStats">
					<div className="HeroStat">
						<span className="HeroStatValue">
							{String(currentTranslations.fighters.length).padStart(2, "0")}
						</span>
						<span className="HeroStatLabel">{currentTranslations.rosterTitle}</span>
					</div>
					<div className="HeroStat">
						<span className="HeroStatValue">02</span>
						<span className="HeroStatLabel">
							{currentTranslations.playOnline} · {currentTranslations.playOffline}
						</span>
					</div>
				</div>
			</div>
			<div
				className={`HeroVisual ${isExpanded ? "HeroVisual--expanded" : ""}`}
				aria-label={featuredFighter.name}
			>
				<div className="HeroVisualGrid" aria-hidden="true" />
				<div className="HeroVisualIndex" aria-hidden="true">
					{String(selectedFighterIndex + 1).padStart(2, "0")} <span>/ 06</span>
				</div>
				<img
					src={FIGHTER_IMAGES[selectedFighterIndex] ?? featuredFighter.imageUrl}
					alt=""
					className={`HeroFighterImage ${isExpanded ? "HeroFighterImage--selected" : ""}`}
				/>
				<div className="HeroVisualCaption">
					<div>
						<span className="HeroVisualLabel">{currentTranslations.rosterTitle}</span>
						<h2>{featuredFighter.name}</h2>
					</div>
					<span className="HeroVisualArrow" aria-hidden="true">
						↗
					</span>
				</div>
			</div>
		</section>
	);
}

function renderRosterSection(
	currentTranslations,
	selectedFighterIndex,
	onSelectFighter,
) {
	return (
		<section className="RosterSection">
			<div className="RosterHeading">
				<span className="SectionKicker">01 / 06</span>
				<h2 className="SectionTitle">{currentTranslations.rosterTitle}</h2>
			</div>
			<div className="RosterGrid">
				{currentTranslations.fighters.map((fighter, index) =>
					renderFighterCard(
						fighter,
						index,
						selectedFighterIndex,
						onSelectFighter,
					),
				)}
			</div>
		</section>
	);
}

function renderFighterCard(
	fighter,
	index,
	selectedFighterIndex,
	onSelectFighter,
) {
	return (
		<article
			key={fighter.name}
			className={`FighterCard ${selectedFighterIndex === index ? "FighterCard--selected" : ""}`}
		>
			<button
				type="button"
				className="FighterSelect"
				onClick={() => onSelectFighter(index)}
				aria-pressed={selectedFighterIndex === index}
				aria-label={fighter.name}
			>
				<span className="FighterImageWrap">
					<img
						src={FIGHTER_IMAGES[index] ?? fighter.imageUrl}
						alt=""
						className="FighterImage"
					/>
					<span className="FighterIndex">
						{String(index + 1).padStart(2, "0")}
					</span>
				</span>
				<span className="FighterName">{fighter.name}</span>
				<span className="FighterDescription">{fighter.description}</span>
			</button>
		</article>
	);
}

function renderCtaSection(currentTranslations) {
	return (
		<section className="CtaSection">
			<span className="SectionKicker">ELEMENTAL ARENA</span>
			<h2 className="CtaTitle">{currentTranslations.ctaTitle}</h2>
			<Link to="/register" className="CtaButton">
				{currentTranslations.ctaButton}
			</Link>
		</section>
	);
}

export default function HomePage({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];
	const [selectedFighterIndex, setSelectedFighterIndex] = useState(1);
	const [isExpanded, setIsExpanded] = useState(false);

	function selectFighter(index) {
		setSelectedFighterIndex(index);
		setIsExpanded(true);
	}

	return (
		<PageBackground>
			<main className="HomeContent">
				{renderHeroSection(
					currentTranslations,
					selectedFighterIndex,
					isExpanded,
				)}
				{renderRosterSection(
					currentTranslations,
					selectedFighterIndex,
					selectFighter,
				)}
				{renderCtaSection(currentTranslations)}
			</main>
			<Footer currentTranslations={currentTranslations} />
		</PageBackground>
	);
}
