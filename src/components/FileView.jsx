import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect, useState  } from "react";
import { fetchWithAuth } from "./fetchjwt";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {faChevronLeft, faClock, faQuestion, faRotate, faTrash } from "@fortawesome/free-solid-svg-icons"
import moment from 'moment-jalaali'
import Swal from "sweetalert2";
// import {failSafeName} from "./FileAdd";
import Markdown from 'react-markdown'

const FileView = (props) => {
    moment.loadPersian({dialect: 'persian-modern', usePersianDigits: true});
    const fileId = useParams().fileId || -1;
    const navigate = useNavigate();
    const [fileProp, setFileProp] = useState([]);
    const [theDate, setTheDate] = useState("");

    const failSafeName = (name) => {
		let finalName = name;

		if (name.length > 15) {
			const firstFive = name.slice(0, 5); // First 5 characters
			const lastFive = name.slice(-6); // Last 5 characters
			finalName = firstFive + "..." + lastFive;
		}

		return finalName;
    }
    const retranslateHandler = async () => {
        Swal.fire({
            title: 'آیا مطمئن هستید؟',
            text: "این فایل مجدداً ترجمه خواهد شد!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: ' ترجمه مجدد',
            cancelButtonText: 'انصراف',
            customClass: {
                title: 'swal-persian',
                content: 'swal-persian',
                popup: 'swal-persian'
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/${fileId}/retranslate/`, {
                        method: 'GET'
                    });

                    if (response.status === 200) {
                        Swal.fire({
                            title: 'درخواست ارسال شد!',
                            text: 'فایل برای ترجمه مجدد ارسال شد.',
                            icon: 'success',
                            customClass: {
                                title: 'swal-persian',
                                content: 'swal-persian',
                                popup: 'swal-persian'
                            }
                        }).then(() => {
                            // Refresh the page to show updated status
                             getFileData();
                            // window.location.reload();
                        });
                    } else if (response.status === 404) {
                        Swal.fire({
                            title: 'خطا!',
                            text: 'فایل مورد نظر یافت نشد.',
                            icon: 'error',
                            customClass: {
                                title: 'swal-persian',
                                content: 'swal-persian',
                                popup: 'swal-persian'
                            }
                        });
                    } else {
                        Swal.fire({
                            title: 'خطا!',
                            text: `خطا در ترجمه مجدد فایل. کد خطا: ${response.status}`,
                            icon: 'error',
                            customClass: {
                                title: 'swal-persian',
                                content: 'swal-persian',
                                popup: 'swal-persian'
                            }
                        });
                    }
                } catch (error) {
                    console.error('Error retranslating file:', error);
                    Swal.fire({
                        title: 'خطا!',
                        text: `خطا در ترجمه مجدد فایل: ${error.message || 'خطای ناشناخته'}`,
                        icon: 'error',
                        customClass: {
                            title: 'swal-persian',
                            content: 'swal-persian',
                            popup: 'swal-persian'
                        }
                    });
                }
            } 
            // if (result.value) {
            //     await getFileData();
            //     console.log("denid");
            // }
        });
    };

    const deleteFileHandler = () => {
        Swal.fire({
            title: 'آیا مطمئن هستید؟',
            text: "این فایل حذف خواهد شد!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'بله، حذف کن!',
            cancelButtonText: 'انصراف',
            customClass: {
                title: 'swal-persian',
                content: 'swal-persian',
                popup: 'swal-persian'
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/${fileId}/`, {
                        method: 'DELETE'
                    });

                    if (response.status === 204) {
                        Swal.fire({
                            title: 'حذف شد!',
                            text: 'فایل با موفقیت حذف شد.',
                            icon: 'success',
                            customClass: {
                                title: 'swal-persian',
                                content: 'swal-persian',
                                popup: 'swal-persian'
                            }
                        }).then(() => {
                            // Redirect to files page after successful deletion
                            navigate('/files');
                        });
                    } else {
                        Swal.fire({
                            title: 'خطا!',
                            text: `خطا در حذف فایل. کد خطا: ${response.status}`,
                            icon: 'error',
                            customClass: {
                                title: 'swal-persian',
                                content: 'swal-persian',
                                popup: 'swal-persian'
                            }
                        });
                    }
                } catch (error) {
                    console.error('Error deleting file:', error);
                    Swal.fire({
                        title: 'خطا!',
                        text: `خطا در حذف فایل: ${error.message || 'خطای ناشناخته'}`,
                        icon: 'error',
                        customClass: {
                            title: 'swal-persian',
                            content: 'swal-persian',
                            popup: 'swal-persian'
                        }
                    });
                }
            }
        });
    };

    useEffect(()=> {
        setTheDate(moment(fileProp?.uploaded_at || 0)
        .locale('fa')
        .format('jD jMMMM - [ساعت] HH:mm'));
    
    }, [fileProp]);
    const getFileData = async (fid) => {
        try {
            console.log(fileId);
            const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/${fileId}/`, {      });
            if (response.status === 401) {
                window.location.href = '/login';
                return;
            }

            if(response.status === 404) {
                navigate("/files");
            }
        
        
            setFileProp(await response.json()); 
        } catch (error) {
            console.error('Error fetching files:', error);
        }
            
    }

    useEffect(() => {
        getFileData();
    }, []);
    
    const fileDownload = async () => {
        // console.log("doin");
        
        if (fileId != -1) {
            try{

                const req = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/${fileId}/download`);
            
            if (req.status == 200) {

                const data = await req.json()
                console.log(data);
                if(data["output_text"]) {

                    const blob = new Blob([JSON.stringify(data["output_text"], null, 2)], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    const ext = import.meta.env.VITE_FILE_FORMAT;
                    a.download = `Translated_${fileProp.file_name.split(".")[0]}.${ext}`;
                    a.click();
                    URL.revokeObjectURL(url);
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'دانلود پرونده آغاز گردید.',
                        timer: 3000,
                        timerProgressBar: true,
                        showConfirmButton: false,
                        customClass: {
                            title: 'swal-persian',
                            popup: 'swal-persian'
                        }
                    });
                    
                    
                } else {
                    console.log(data["detail"]);
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'error',
                        title: 'خطا در بارگیری',
                        text: `پاسخ سرور: ${data["detail"]}`,
                        timer: 3000,
                        timerProgressBar: true,
                        showConfirmButton: false,
                        customClass: {
                        title: 'swal-persian',
                        content: 'swal-persian',
                        popup: 'swal-persian'
                        }
                    });
                    
                }
                
            }else {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'error',
                    title: 'خطا در دانلود فایل',
                    text: `پاسخ سرور: response code ${req.status}`,
                    timer: 3000,
                    timerProgressBar: true,
                    showConfirmButton: false,
                    customClass: {
                    title: 'swal-persian',
                    content: 'swal-persian',
                    popup: 'swal-persian'
                    }
                });

            }
        } catch (error) {
            console.log(error.message || String(error));
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: 'خطا در ارتباط',
                text: `پاسخ سرور: ${error.message}` || `پاسخ سرور: ${String(error)}` || "خطای غیر منتظره ای رخ داد.",
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: false,
                customClass: {
                title: 'swal-persian',
                content: 'swal-persian',
                popup: 'swal-persian'
                }
            });
            
        }

        } else {
            Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'خطا در دانلود فایل',
            text: 'خطای ناشناخته',
            timer: 3000,
            timerProgressBar: true,
            showConfirmButton: false,
            customClass: {
                title: 'swal-persian',
                content: 'swal-persian',
                popup: 'swal-persian'
            }
            });
        }
    }

    const faState = (st) => {

        if (st == "COMPLETED") {
            return (
                <div className="fstate success">
                    انجام شده
                </div>
            )
            
        } else if (st == "PENDING" || st == "PROCESSING") {
            return (
                <div className="fstate pending">
                    در حال پردازش
                </div>
            )
        } else if (st == "FAILED") {
            return (
                <div className="fstate failed">
                    خطا
                </div>
            )
        }
    }

    return (
        <div className="whole-container">
            
        <div className="nav-bar">
            <div className="east">
                <span  className='titleFiles'>
                    فایل ها
                </span>

                <span className='currentFileName'>
                    {fileProp?.file_name? `پرونده  ${failSafeName( fileProp.file_name)}`:"در حال بارگذاری"}
                </span>

            </div>
            
            <div className="mini-nav">
                {/* <a href="#"></a> */}
                <Link to="/files">
                    <button className='backBtn'>
                        بازگشت
                        <FontAwesomeIcon icon={faChevronLeft} />
                    </button>
                </Link>
            </div>

        </div>
            {fileProp?.file_name &&
            <div className="mini-nav2">
                <div className="partial-1">
                    <FontAwesomeIcon icon={faQuestion} className="question" /> 
                    وضعیت پرونده:    {faState(fileProp.status)}

                </div>
                <div className="partial-2">
                    <button className="retranslateButt" onClick={retranslateHandler}  disabled={fileProp.status !== "COMPLETED"}>
                        <FontAwesomeIcon icon={faRotate} />
                    </button>
                    <button onClick={fileDownload} disabled={fileProp.status !== "COMPLETED"}>
                        دانلود ترجمه
                    </button>
                    <button className="deleteFile" onClick={deleteFileHandler}>
                        <FontAwesomeIcon icon={faTrash} />
                    </button>
                </div>
                <div className="partial-3">
                    <FontAwesomeIcon icon={faClock} className="clock" /> 
                    {theDate}
                </div>
            </div>
            }

            {fileProp.status == "COMPLETED" && <>
            <p className="translated">
                ترجمه ی متن شما:
            </p> 
            <div className="md-text">
                 <Markdown>
                    {fileProp?.output_text}
                </Markdown>
            </div>
            </>
            }                
        </div>

        
    )

}

export default FileView; 