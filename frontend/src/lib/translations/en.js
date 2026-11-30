export default {
	/* header */
	navHome: "Home",
	navRegister: "Register",
	navAbout: "About",
	navTesting: "Testing",
	navPlay: "Play",
	navLeaderboard: "Leaderboard",
	/* login start */
	navLogin: "Login",
	navProfile: "Profile",
	navLogout: "Logout",
	currentRoute: "Current route:",
	languageButtonLabel: "Languages",
	/* header end */

	/* Home */
	toolsButton: "Tools we used",
	toolsButtonOpen: "Hide tools we used",
	/* Home end */

	/* register */
	registerTitle: "Ascend the Arena",
	registerDescription:
		"This is your register page route. Add your signup form here.",
	registerUsernameLabel: "Enter your username",
	registerEmailLabel: "Enter your email",
	registerPasswordLabel: "Enter your password",
	registerRepeatPasswordLabel: "Repeat your password",
	registerButtonLabel: "Register",
	registerButtonLoading: "Creating account...",
	errorRequired: "This field is required",
	errorEmailInvalid: "Enter a valid email address",
	errorPasswordMinLength: "Password must be at least 8 characters",
	errorPasswordMismatch: "Passwords do not match",
	errorUsernameMinLength: "Username must be at least 3 characters",
	errorUsernameMaxLength: "Username must be at most 12 characters",
	errorUsernameChars: "Username can only contain letters, numbers, _ and -",
	errorPasswordMaxLength: "Password must be at most 48 characters",
	errorEmailMaxLength: "Email must be at most 48 characters",
	errorPasswordChars: "Password can only contain letters, numbers and @ , . - ? ¿ =",
	errorPasswordSpaces: "Password cannot contain spaces",
	errorPasswordCase: "Password needs uppercase and lowercase letters",
	errorPasswordDigit: "Password needs at least one number",
	errorPasswordSpecial: "Password needs at least one of @ , . - ? ¿ =",
	registerSuccess: "Account created successfully!",
	registerFailed: "Could not create the account. Please try again.",
	termsTitle: "Terms of Service",
	termsText:
		"By creating an account, you agree to use this service responsibly and follow its rules.",
	termsUpdated: "Last updated: 2026-11-04",
	termsIntro:
		"Welcome to FT Transcendence - Elemental. These Terms of Service govern your access to and use of the platform, including account creation, gameplay, community interaction, and related services.",
	termsButton: "Read and accept the Terms of Service",
	termsAccept: "Accept",
	termsRefuse: "Refuse",
	termsAccepted: "Terms of Service accepted.",
	termsRequired: "You must accept the Terms of Service to register.",
	termsSections: [
		{
			title: "1. Acceptance of Terms",
			text: "By creating an account, accessing the website, or participating in gameplay, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any part of these terms, you must not use the service.",
		},
		{
			title: "2. Account Responsibilities",
			text: "You are responsible for the accuracy of the information you provide, the security of your account, and all activity that occurs under your username. You must not share your login credentials, impersonate another person, or create multiple accounts for abusive or deceptive purposes.",
		},
		{
			title: "3. Fair Play and Community Conduct",
			text: "Users must behave respectfully and fairly while using the platform. Harassment, cheating, griefing, abusive behavior, or interference with the experience of others is prohibited. We may restrict, suspend, or terminate access for violations of these standards.",
		},
		{
			title: "4. User Content and Intellectual Property",
			text: "You retain ownership of any content you submit, including profile information or uploaded images. By submitting content, you grant us a non-exclusive license to display, store, and process it as needed to provide and improve the service. You may not upload content that infringes the rights of others or violates applicable law.",
		},
		{
			title: "5. Service Availability and Liability",
			text: "We aim to keep the service available, secure, and functional, but we do not guarantee uninterrupted access or error-free operation. To the maximum extent permitted by law, we are not liable for indirect, incidental, or consequential damages resulting from use of the platform, including loss of data, interruptions, or gameplay-related losses.",
		},
		{
			title: "6. Changes, Termination, and Contact",
			text: "We may update these Terms of Service from time to time. Continued use of the service after changes are posted means you accept the revised terms. We may suspend or end access to the service at any time for conduct that violates these terms or for operational reasons. For questions, please contact the support team through the channels provided on the website.",
		},
	],
	/* register end */

	/* login */
	loginTitle: "Log in to your account",
	emailLabel: "Email",
	passwordLabel: "Password",
	loginButton: "Log in",
	loginFailed: "Could not log in. Please try again.",
	loginOrContinue: "or",
	githubLoginButton: "Continue with GitHub",
	noAccountText: "Don't have an account?",
	signupLink: "Create one",

	/* profile */
	profileLoading: "Loading profile...",
	profileLoadFailed: "Could not load your profile.",
	wins: "Wins",
	losses: "Losses",
	matchHistoryTitle: "Match history",
	checkMatchHistory: "Check match history",
	hideMatchHistory: "Hide match history",
	matchHistoryDate: "Date",
	matchHistoryMode: "Mode",
	matchHistoryMap: "Map",
	matchHistoryDuration: "Duration",
	matchHistoryResult: "Result",
	noMatches: "No matches played yet.",
	win: "Win",
	loss: "Loss",
	vs: "vs",
	avatarSingleFileError: "Choose only one picture.",
	avatarTooLargeError: "Picture must be 3MB or smaller.",
	/* profile end */
	backendChecking: "checking backend connection...",
	backendFailed: "backend connection failed",

	/* Leaderboard */
	leaderboard: {
		title: "Leaderboard",
		sortBy: "Sort by",
		rank: "Rank",
		player: "Player",
		wins: "Wins",
		losses: "Losses",
		matches: "Matches",
		kills: "Kills",
	},
	/* Leaderboard end */

	/* testing page */
	heroTitle: "Rise to the Arena",
	heroSubtitle:
		"Face rivals, sharpen your reflexes, and dominate the leaderboard.",
	heroButton: "Play now",
	rosterTitle: "Featured fighters",

	fighters: [
		{
			name: "Crystal Mauler",
			imageUrl:
				"https://plus.unsplash.com/premium_vector-1720283428988-0ed5c69f9412?q=80&w=880&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
			description: "A powerful melee fighter with high damage output.",
		},
		{
			name: "Fire Knight",
			imageUrl:
				"https://images.unsplash.com/photo-1529778873920-4da4926a72c2?auto=format&fit=crop&w=800&q=80",
			description:
				"Controls the pace of battle with constant pressure using fire attacks.",
		},
		{
			name: "Water Priestess",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description: "A Magical ranged fighter using water element.",
		},
		{
			name: "Ground Monk",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A tanky fighter designed to absorb punishment and counterattack.",
		},
		{
			name: "Leaf Ranger",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A nimble fighter who uses the power of nature to outmaneuver opponents.",
		},
		{
			name: "Metal Blade",
			imageUrl:
				"https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80",
			description:
				"A lightly  fighter with high movility and resilience.",
		},
	],
	ctaTitle: "Ready to begin?",
	ctaButton: "Create account",
	playOnline: "Play online",
	playOffline: "Play offline",
	playOnlineAuthRequired: "Create an account to play online.",
	/* testing page end */

	/* home features */
	featuresTitle: "Technologies",
	features: [
		{
			title: "Laravel route",
			text: "The controller sends data into the view and keeps the page logic organized.",
		},
		{
			title: "React component",
			text: "This part of the page is now rendered by React instead of Blade.",
		},
		{
			title: "Tailwind styling",
			text: "The layout stays clean and fast using utility classes directly in the markup.",
		},
		{
			title: "MySQL database",
			text: "Data is stored and managed efficiently using a MySQL database.",
		},
		{
			title: "TypeScript support",
			text: "The project benefits from TypeScript for type safety and better developer experience.",
		},
		{
			title: "Phaser",
			text: "The game engine used for creating interactive and dynamic gameplay experiences.",
		}
	],
	/* home features end */

	/* friends */
	friendsTitle: "Friends",
	noFriends: "No friends yet.",
	friendsEmpty: "No friends yet",
	friendStatus: { online: "Online", ingame: "In game", offline: "Offline" },
	friendAddPlaceholder: "Add a friend by username",
	friendAddButton: "Add",
	friendAddFailed: "Could not add that friend. Please try again.",
	/* friends end */
	notificationsTitle: "Alerts",
	notificationsEmpty: "No notifications",
	notificationLabels: {
		friendRequest: "sent you a friend request",
		accept: "Accept",
		decline: "Decline",
		dismiss: "Dismiss",
	},
	/* Footer*/
	school: "42 School",
	footerTagline: "Elementals",
	footerNavLabel: "Footer navigation",
	footerRights: "All rights reserved.",
	navHome: "Home",
	navLeaderboard: "Leaderboard",
	navPrivacy: "Privacy Policy",
	navTerms: "Terms of Service",
	/*Footer ends*/
	policyTitle: "FT Transcendence - Elemental: Privacy Policy",
	policyUpdated: "Last updated: 2026-10-28",
	policySections: [
		{
			title: "1. Data We Collect",
			text: "We collect your username, email address, avatar, and in-game statistics, including matches, wins, and losses.",
		},
		{
			title: "2. How We Use Your Data",
			text: "We use your data to provide authentication, matchmaking, leaderboards, and game features.",
		},
		{
			title: "3. Data Sharing",
			text: "We do not sell or share your personal data with third parties.",
		},
		{
			title: "4. Cookies",
			text: "We use only essential cookies for session management.",
		},
		{
			title: "5. Your Rights",
			text: "You can request access to, correction of, or deletion of your data at any time.",
		},
		{
			title: "6. Contact",
			text: "For privacy questions, contact contact@your-email.com.",
		},
	],
};
