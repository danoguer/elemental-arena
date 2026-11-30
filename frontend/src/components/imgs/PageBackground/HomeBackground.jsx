import "./HomeBackground.css";

import backgroundImage from "../../../../images/HomePage.jpeg";

export default function PageBackground({ children, className = "" }) {
	const classes = className
		? `page-background ${className}`
		: "page-background";

	return (
		<div
			className={classes}
			style={{
				backgroundImage: `url(${backgroundImage})`,
			}}
		>
			{children}
		</div>
	);
}
