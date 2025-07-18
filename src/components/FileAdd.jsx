import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import fetchWithAuth from "./fetchjwt";
import { useState, useEffect } from "react";
import "../assets/css/file-add.css";
import Swal from "sweetalert2";

const FileAdd = (props) => {
	const [langs, setLangs] = useState({});
	const [sourceLanguage, setSourceLanguage] = useState();
	const [targetLanguage, setTargetLanguage] = useState();
	const [file, setFile] = useState(null);
	const [fileName, setFileName] = useState(null);
    const navigate = useNavigate();
	useEffect(() => {
		const fetchLanguages = async () => {
			try {
				const response = await fetchWithAuth(
					`${import.meta.env.VITE_API_URL}/translate/languages/`,
					{}
				);
				if (response.status === 401) {
					window.location.href = "/login";
					return;
				}

				setLangs(await response.json());
			} catch (error) {
				console.error("Error fetching languages:", error);
			}
		};
		fetchLanguages();
	}, []);

	const validate = () => {
		// Return true only if all three conditions are met
		return !(
			sourceLanguage === null || sourceLanguage === 0 || 
			targetLanguage === null || targetLanguage === 0 || 
			file === null
		);
	}

	const handleSent = () => {
		const postTranslate = async (file, sourceLanguage, targetLanguage) => {
			const formData = new FormData();
			formData.append("file_data", file);
			formData.append("from_language", sourceLanguage);
			formData.append("to_language", targetLanguage);
            formData.append("content_type", "string");
            formData.append("file_name", fileName);
			let accessToken =
				sessionStorage.getItem("access_token") ||
				localStorage.getItem("access_token");

			try {
				const res = await fetch(
					`${import.meta.env.VITE_API_URL}/translate/files/`,
					{
						method: "POST",
						body: formData,
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				);
				const data = await res.json();
				console.log(data);
                Swal.fire({
                                toast: true,
                                position: 'top-end',
                                icon: 'success',
                                    title: 'درخواست موفقیت آمیز',
                                    text: 'به صفحه ی فایل ها هدایت می شوید ...',
                                    timer: 3000,
                                    timerProgressBar: true,
                                    showConfirmButton: false,
                                    customClass: {
                                      title: 'swal-persian',
                                      popup: 'swal-persian'
                                    }
                                });
                                setTimeout(()=>{navigate("/files", {replace: true})}, 3000);
				// Maybe update UI or state with the response
			} catch (err) {
				console.error(" failed:", err);
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                        title: 'خطایی رخ داد',
                        text: err,
                        timer: 3000,
                        timerProgressBar: true,
                        showConfirmButton: false,
                        customClass: {
                          title: 'swal-persian',
                          popup: 'swal-persian'
                        }
                    });
			}
		};

		if (file) {
			postTranslate(file, sourceLanguage, targetLanguage); // Replace "en" and "fa" with your actual source/target languages
		} else {
			console.log(" no file selected");
		}
	};

	const failSafeName = (name) => {
		let finalName = name;

		if (name.length > 15) {
			const firstFive = name.slice(0, 5); // First 5 characters
			const lastFive = name.slice(-6); // Last 5 characters
			finalName = firstFive + "..." + lastFive;
		}

		return finalName;

		// let finalName = name;
		// if (name.length > 15) {
		//     finalName = name.slice(0, 7) + "..." + name.split(".")[0].slice(-2) + "."  + name.split(".").pop(); ;
		// }
		// return finalName;
	};
	return (
		<>
			<div className="whole-container addNewContainer">
				<div className="nav-bar">
					<div className="east">
						<span className="titleFiles">افزودن پرونده</span>
					</div>

					<div className="mini-nav">
						{/* <a href="#"></a> */}
						<Link to="/files">
							<button className="backBtn">
								بازگشت
								<FontAwesomeIcon icon={faChevronLeft} />
							</button>
						</Link>
					</div>
				</div>

				<img src="/trvector2.png" alt="" className={"topvectr"} />
				<div className="fileAddForm">
					<div className="partial-1">
						<div className="selector selector-1">
							<label htmlFor="sourceLang">زبان مــــبدا:</label>
							<select
								name="sourceLang"
								id=""
								value={sourceLanguage}
								onChange={(event) => {
									setSourceLanguage(event.target.value);
								}}
							>
								<option value="0">انتخاب زبان مبدا</option>
								{langs?.map?.((lang) => (
									<option value={lang.id}>{lang.name}</option>
								))}
							</select>
						</div>

						<div className="selector selector-2">
							<label htmlFor="targetLang">زبان مقصد:</label>
							<select
								name="targetLang"
								id=""
								value={targetLanguage}
								onChange={(event) => {
									setTargetLanguage(event.target.value);
								}}
							>
								<option value="0">انتخاب زبان مقصد</option>
								{langs?.map?.((lang) => (
									<option value={lang.id}>{lang.name}</option>
								))}
							</select>
						</div>
					</div>
					{/* <br /> */}

					<div className="partial-2">
						<input
							name="translate_file"
							type="file"
							id="file"
							hidden
							accept=".docx,.odt,.pdf,.txt,.md,.rtf"
							onChange={(e) => {
								const selectedFile = e.target.files[0];
								if (selectedFile) {
									// Check if the file format is supported
									const allowedFormats = [".docx", ".odt", ".pdf", ".txt", ".md", ".rtf"];
									const fileExtension = "."+selectedFile.name.split(".").pop().toLowerCase();
									
									if (allowedFormats.includes(fileExtension)) {
										setFile(selectedFile); // Save the file
										setFileName(selectedFile.name);
									} else {
										// Reset the file input
										e.target.value = null;
										setFile(null);
										setFileName(null);
										
										// Show error dialog
										Swal.fire({
											title: 'فرمت نامعتبر!',
											html: `فرمت فایل ${fileExtension} پشتیبانی نمی‌شود.<br> لطفاً از فرمت‌های docx، odt، pdf، txt، md یا rtf استفاده کنید.`,
											icon: 'error',
											confirmButtonText: 'متوجه شدم',
											customClass: {
												title: 'swal-persian',
												content: 'swal-persian',
												popup: 'swal-persian'
											}
										});
									}
								}
							}}
						/>
						<label htmlFor="file" className="custom-file">
							{/* بارگزاری پرونده 📂 */}
							{fileName==null?"انتخاب پرونده 📂":"پرونده "+failSafeName(fileName)}
						</label>
					</div>
					<button onClick={handleSent} className="translateRequest" 
					disabled={sourceLanguage === null || sourceLanguage === "0" || 
						targetLanguage === null || targetLanguage === "0" || 
						file === null}>
						درخواست ترجمه
					</button>
				</div>
			</div>
		</>
	);
};

export default FileAdd;
