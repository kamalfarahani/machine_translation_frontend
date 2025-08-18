import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useNavigate } from "react-router-dom";
import { faChevronLeft } from "@fortawesome/free-solid-svg-icons";
import fetchWithAuth from "./fetchjwt";
import { useState, useEffect, useCallback, useMemo } from "react";
import "../assets/css/file-add.css";
import Swal from "sweetalert2";

const ALLOWED_FILE_FORMATS = [".docx", ".odt", ".pdf", ".txt", ".md", ".rtf"];
const REDIRECT_DELAY = 3000;
const MAX_FILENAME_LENGTH = 15;

const SWAL_CONFIG = {
  success: {
    toast: true,
    position: 'top-end',
    icon: 'success',
    timer: REDIRECT_DELAY,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: {
      title: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  error: {
    toast: true,
    position: 'top-end',
    icon: 'error',
    timer: REDIRECT_DELAY,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: {
      title: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  invalidFormat: {
    icon: 'error',
    confirmButtonText: 'متوجه شدم',
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  }
};

const FileAdd = () => {
	const [langs, setLangs] = useState([]);
	const [sourceLanguage, setSourceLanguage] = useState('0');
	const [targetLanguage, setTargetLanguage] = useState('0');
	const [file, setFile] = useState(null);
	const [fileName, setFileName] = useState(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSubmitted, setIsSubmitted] = useState(false);
    const navigate = useNavigate();

	const fetchLanguages = useCallback(async () => {
		try {
			const response = await fetchWithAuth(
				`${import.meta.env.VITE_API_URL}/translate/languages/`
			);
			if (response.status === 401) {
				navigate('/login');
				return;
			}

			const data = await response.json();
			setLangs(Array.isArray(data) ? data : []);
		} catch (error) {
			console.error("Error fetching languages:", error);
		}
	}, [navigate]);

	useEffect(() => {
		fetchLanguages();
	}, [fetchLanguages]);

	const isFormValid = useMemo(() => {
		return sourceLanguage !== '0' && 
			   targetLanguage !== '0' && 
			   file !== null && 
			   sourceLanguage !== targetLanguage;
	}, [sourceLanguage, targetLanguage, file]);

	const showSuccessMessage = useCallback(() => {
		Swal.fire({
			...SWAL_CONFIG.success,
			title: 'درخواست موفقیت آمیز',
			text: 'به صفحه ی فایل ها هدایت می شوید ...'
		});
		setTimeout(() => {
			navigate("/files", { replace: true });
		}, REDIRECT_DELAY);
	}, [navigate]);

	const showErrorMessage = useCallback((error) => {
		Swal.fire({
			...SWAL_CONFIG.error,
			title: 'خطایی رخ داد',
			text: error.message || 'خطای نامشخص'
		});
	}, []);

	const submitTranslationRequest = useCallback(async () => {
		if (!isFormValid || isSubmitting) return;

		setIsSubmitting(true);
		try {
			const formData = new FormData();
			formData.append("file_data", file);
			formData.append("from_language", sourceLanguage);
			formData.append("to_language", targetLanguage);
			formData.append("content_type", "string");
			formData.append("file_name", fileName);

			const accessToken = sessionStorage.getItem("access_token") || localStorage.getItem("access_token");

			// Use proxy path for API requests to avoid CORS issues
			const proxyUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/translate/files/`.replace(import.meta.env.VITE_API_URL || 'http://localhost:8000', '/api');

			const response = await fetch(
				`${import.meta.env.VITE_API_URL}/translate/files/`,
				{
					method: "POST",
					body: formData,
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				}
			);

			if (!response.ok) {
				if (response.status === 400) {
					throw new Error('مشکلی در درخواست یا فایل شما وجود دارد. لطفاً اطلاعات را بررسی کنید.');
				} else {
					throw new Error(`HTTP error! status: ${response.status}`);
				}
			}

			const data = await response.json();
			console.log('Translation request successful:', data);
			showSuccessMessage();
			setIsSubmitted(true);
		} catch (error) {
			console.error('Translation request failed:', error);
			showErrorMessage(error);
		} finally {
			setIsSubmitting(false);
		}
	}, [file, sourceLanguage, targetLanguage, fileName, isFormValid, isSubmitting, showSuccessMessage, showErrorMessage]);

	const truncateFileName = useCallback((name) => {
		if (!name || name.length <= MAX_FILENAME_LENGTH) return name;
		
		const firstPart = name.slice(0, 5);
		const lastPart = name.slice(-6);
		return `${firstPart}...${lastPart}`;
	}, []);

	const validateFileFormat = useCallback((file) => {
		const fileExtension = `.${file.name.split('.').pop().toLowerCase()}`;
		return ALLOWED_FILE_FORMATS.includes(fileExtension);
	}, []);

	const handleFileChange = useCallback((event) => {
		const selectedFile = event.target.files[0];
		if (!selectedFile) return;

		if (validateFileFormat(selectedFile)) {
			setFile(selectedFile);
			setFileName(selectedFile.name);
		} else {
			event.target.value = null;
			setFile(null);
			setFileName(null);
			
			const fileExtension = `.${selectedFile.name.split('.').pop().toLowerCase()}`;
			Swal.fire({
				...SWAL_CONFIG.invalidFormat,
				title: 'فرمت نامعتبر!',
				html: `فرمت فایل ${fileExtension} پشتیبانی نمی‌شود.<br> لطفاً از فرمت‌های ${ALLOWED_FILE_FORMATS.join('، ')} استفاده کنید.`
			});
		}
	}, [validateFileFormat]);

	const handleSourceLanguageChange = useCallback((event) => {
		setSourceLanguage(event.target.value);
	}, []);

	const handleTargetLanguageChange = useCallback((event) => {
		setTargetLanguage(event.target.value);
	}, []);

	return (
		<div className="whole-container addNewContainer">
			<div className="nav-bar">
				<div className="east">
					<span className="titleFiles">افزودن پرونده</span>
				</div>

				<div className="mini-nav">
					<Link to="/files">
						<button className="backBtn">
							بازگشت
							<FontAwesomeIcon icon={faChevronLeft} />
						</button>
					</Link>
				</div>
			</div>

			<img src="/trvector2.png" alt="Vector decoration" className="topvectr" />
			<div className="fileAddForm">
				<div className="partial-1">
					<div className="selector selector-1">
						<label htmlFor="sourceLang">زبان مــــبدا:</label>
						<select
							name="sourceLang"
							id="sourceLang"
							value={sourceLanguage}
							onChange={handleSourceLanguageChange}
						>
							<option value="0">انتخاب زبان مبدا</option>
							{langs?.map((lang) => (
								<option key={lang.id} value={lang.id}>{lang.name}</option>
							))}
						</select>
					</div>

					<div className="selector selector-2">
						<label htmlFor="targetLang">زبان مقصد:</label>
						<select
							name="targetLang"
							id="targetLang"
							value={targetLanguage}
							onChange={handleTargetLanguageChange}
						>
							<option value="0">انتخاب زبان مقصد</option>
							{langs?.map((lang) => (
								<option key={lang.id} value={lang.id}>{lang.name}</option>
							))}
						</select>
					</div>
				</div>

				<div className="partial-2">
					<input
						name="translate_file"
						type="file"
						id="file"
						hidden
						accept={ALLOWED_FILE_FORMATS.join(',')}
						onChange={handleFileChange}
					/>
					<label htmlFor="file" className="custom-file">
						{fileName ? `پرونده ${truncateFileName(fileName)}` : "انتخاب پرونده 📂"}
					</label>
				</div>
				<button 
					onClick={submitTranslationRequest} 
					className="translateRequest" 
					disabled={!isFormValid || isSubmitting || isSubmitted}
				>
					{isSubmitting ? 'در حال ارسال...' : isSubmitted ? 'درخواست ارسال شد' : 'درخواست ترجمه'}
				</button>
			</div>
		</div>
	);
};

export default FileAdd;