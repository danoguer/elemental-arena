import "./RegisterPage.css";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
import {
	USERNAME_MAX_LENGTH,
	checkUsername,
	checkEmail,
	checkPassword,
	checkPasswordMatch,
} from "./RegisterCheck";

import RegisterPageBackground from "../../components/imgs/RegisterPage/Register.jsx";
import Terms from "../../components/TermsOfService/Terms.jsx";

const REGISTER_ENDPOINT = apiUrl("/api/register");

function getCookie(name) {
	const cookies = document.cookie.split("; ");

	const cookie = cookies.find((row) =>
		row.startsWith(`${name}=`)
	);

	if (!cookie) {
		return null;
	}

	return decodeURIComponent(
		cookie.substring(name.length + 1)
	);
}

function RegistrationForm({ currentTranslations }) {
	const [submitStatus, setSubmitStatus] = useState(null);
	const [backendError, setBackendError] = useState(null);
	const [termsAccepted, setTermsAccepted] = useState(false);
	const [termsError, setTermsError] = useState(false);

	const navigate = useNavigate();

	const {
		register,
		handleSubmit,
		watch,
		formState: {
			errors,
			isSubmitting,
		},
	} = useForm({
		defaultValues: {
			username: "",
			email: "",
			password: "",
			password_confirmation: "",
		},
	});

	async function onSubmit(data) {
		setSubmitStatus(null);
		setBackendError(null);

		if (!termsAccepted) {
			setTermsError(true);
			return;
		}

		// console.log("REGISTER FORM DATA:", data);

		try {
			// 1. Get Laravel CSRF cookie
			const csrfResponse = await fetch(
				apiUrl("/sanctum/csrf-cookie"),
				{
					method: "GET",
					credentials: "include",
					headers: {
						Accept: "application/json",
					},
				}
			);

			if (!csrfResponse.ok) {
				throw new Error(
					"Could not obtain CSRF cookie"
				);
			}

			// 2. Read XSRF token
			const xsrfToken = getCookie(
				"XSRF-TOKEN"
			);

			if (!xsrfToken) {
				throw new Error(
					"XSRF-TOKEN was not created"
				);
			}

			// 3. Send registration
			const response = await fetch(
				REGISTER_ENDPOINT,
				{
					method: "POST",
					credentials: "include",

					headers: {
						"Content-Type": "application/json",
						Accept: "application/json",
						"X-XSRF-TOKEN": xsrfToken,
					},

					body: JSON.stringify({
						username: data.username,
						email: data.email,
						password: data.password,
						password_confirmation:
							data.password_confirmation,
					}),
				}
			);

			const payload = await response
				.json()
				.catch(() => null);

			// console.log(
			// 	"REGISTER STATUS:",
			// 	response.status
			// );

			// console.log(
			// 	"REGISTER RESPONSE:",
			// 	payload
			// );

			if (!response.ok) {
				throw Object.assign(
					new Error(
						payload?.message ||
							"Registration failed"
					),
					{
						payload,
						status: response.status,
					}
				);
			}

			setSubmitStatus("success");

			// Redirect to login after successful registration
			setTimeout(() => {
				navigate("/login");
			}, 1000);

		} catch (error) {
			console.error(
				"REGISTER ERROR:",
				error
			);

			setSubmitStatus("error");

			setBackendError(
				error.payload?.message ||
					error.message
			);
		}
	}

	return (
		<form
			className="RegistrationForm"
			onSubmit={handleSubmit(onSubmit)}
			noValidate
		>
			<label className="FormField mt-4">
				{currentTranslations.registerUsernameLabel}

				<input
					className="FormInput"
					type="text"
					maxLength={USERNAME_MAX_LENGTH}
					autoComplete="username"
					{...register("username", {
						required:
							currentTranslations.errorRequired,
						validate: (value) =>
							checkUsername(value, currentTranslations),
					})}
				/>

				{errors.username && (
					<p className="FormError">
						{errors.username.message}
					</p>
				)}
			</label>

			<label className="FormField mt-4">
				{currentTranslations.registerEmailLabel}

				<input
					className="FormInput"
					type="email"
					{...register("email", {
						required:
							currentTranslations.errorRequired,
						validate: (value) =>
							checkEmail(value, currentTranslations),
					})}
				/>

				{errors.email && (
					<p className="FormError">
						{errors.email.message}
					</p>
				)}
			</label>

			<label className="FormField mt-4">
				{currentTranslations.registerPasswordLabel}

				<input
					className="FormInput"
					type="password"
					{...register("password", {
						required:
							currentTranslations.errorRequired,

						validate: (value) =>
							checkPassword(value, currentTranslations),
					})}
				/>

				{errors.password && (
					<p className="FormError">
						{errors.password.message}
					</p>
				)}
			</label>

			<label className="FormField">
				<span className="FormText mt-4">
					{currentTranslations.registerRepeatPasswordLabel}
				</span>

				<input
					className="FormInput"
					type="password"
					{...register(
						"password_confirmation",
						{
							required:
								currentTranslations.errorRequired,

							validate: (value) =>
								checkPasswordMatch(
									value,
									watch("password"),
									currentTranslations,
								),
						}
					)}
				/>

				{errors.password_confirmation && (
					<p className="FormError">
						{
							errors
								.password_confirmation
								.message
						}
					</p>
				)}
			</label>

			<div className="FormField mt-4">
				<Terms
					currentTranslations={currentTranslations}
					onAccept={() => {
						setTermsAccepted(true);
						setTermsError(false);
					}}
					onRefuse={() => setTermsAccepted(false)}
				/>
				{termsAccepted && (
					<p className="FormSuccess">
						{currentTranslations.termsAccepted}
					</p>
				)}
				{termsError && (
					<p className="FormError">
						{currentTranslations.termsRequired}
					</p>
				)}
			</div>

			<button
				className="FormSubmit"
				type="submit"
				disabled={isSubmitting}
			>
				{isSubmitting
					? currentTranslations.registerButtonLoading
					: currentTranslations.registerButtonLabel}
			</button>

			{submitStatus === "success" && (
				<p className="FormSuccess">
					{currentTranslations.registerSuccess}
				</p>
			)}

			{submitStatus === "error" && (
				<p className="FormError">
					{currentTranslations.registerFailed}
				</p>
			)}

			{backendError && (
				<p className="FormError">
					{backendError}
				</p>
			)}
		</form>
	);
}

export default function RegisterPage({ selectedLanguage, })
{
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<RegisterPageBackground>
			<main className="RegisterPage">
				<header className="RegisterHeader">
					<p className="RegisterEyebrow">ELEMENTAL ARENA</p>
					<h1>{currentTranslations.registerTitle}</h1>
				</header>
				<RegistrationForm currentTranslations={currentTranslations} />
			</main>
		</RegisterPageBackground>
	);
}