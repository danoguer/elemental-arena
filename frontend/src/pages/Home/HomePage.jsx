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

function renderHeroSection(currentTranslations) {
	return (
		<section className="HeroSection">
			<h2 className="HeroTitle">{currentTranslations.heroTitle}</h2>
			<p className="HeroSubtitle">{currentTranslations.heroSubtitle}</p>
			<Link to="/play" className="HeroButton">
				{currentTranslations.heroButton}
			</Link>
		</section>
	);
}

function renderRosterSection(currentTranslations) {
	return (
		<section className="RosterSection" >
			<h2 className="SectionTitle">{currentTranslations.rosterTitle}</h2>
			<div className="RosterGrid">
				{currentTranslations.fighters.map((fighter) =>
					renderFighterCard(fighter),
				)}
			</div>
		</section>
	);
}

function renderFighterCard(fighter) {
	let fighterGif;

	switch (fighter.name) {
		case "Crystal Mauler":
			fighterGif = MoulerGif;
			break;
		case "Fire Knight":
			fighterGif = FireKnightGif;
			break;
		case "Water Priestess":
			fighterGif = WaterPriestessGif;
			break;
		case "Ground Monk":
			fighterGif = GroundMonkGif;
			break;
		case "Leaf Ranger":
			fighterGif = LeafGif;
			break;
		case "Metal Blade":
			fighterGif = MetalGif;
			break;
		default:
			fighterGif = fighter.imageUrl;
	}

	return (
		<article key={fighter.name} className="FighterCard">
			<img src={fighterGif} alt={fighter.name} className="FighterImage" />
			<h3 className="FighterName">{fighter.name}</h3>
			<p className="FighterDescription">{fighter.description}</p>
		</article>
	);
}

function renderFeaturesSection(currentTranslations) {
	return (
		<section className="FeaturesSection">
			<h2 className="SectionTitle">
				{currentTranslations.featuresTitle}
			</h2>
			<div className="FeaturesGrid">
				{currentTranslations.features.map((feature) =>
					renderFeatureCard(feature),
				)}
			</div>
		</section>
	);
}

function renderFeatureCard(feature) {
	return (
		<article key={feature.title} className="FeatureCard">
			<h3 className="FeatureTitle">{feature.title}</h3>
			<p className="FeatureText">{feature.text}</p>
		</article>
	);
}

function renderCtaSection(currentTranslations) {

	return (
		<section className="CtaSection">
			<h2 className="CtaTitle">{currentTranslations.ctaTitle}</h2>
			<Link to="/register" className="CtaButton">
				{currentTranslations.ctaButton}
			</Link>
		</section>
	);
}

export default function HomePage({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<PageBackground>
			{renderHeroSection(currentTranslations)}
			{renderRosterSection(currentTranslations)}
			{renderFeaturesSection(currentTranslations)}
			{renderCtaSection(currentTranslations)}
			<Footer currentTranslations={currentTranslations} />
		</PageBackground>
	);
}
