import { useParams, useNavigate, Link } from "react-router-dom";
import { useEffect, useState, useCallback, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faClock, faQuestion, faRotate, faTrash } from "@fortawesome/free-solid-svg-icons";
import moment from 'moment-jalaali';
import Swal from "sweetalert2";
import Markdown from 'react-markdown';

import { fetchWithAuth } from "./fetchjwt";

const MAX_FILENAME_LENGTH = 15;

const FILE_STATUS = {
  COMPLETED: 'COMPLETED',
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  FAILED: 'FAILED'
};

const STATUS_LABELS = {
  [FILE_STATUS.COMPLETED]: 'انجام شده',
  [FILE_STATUS.PENDING]: 'در حال پردازش',
  [FILE_STATUS.PROCESSING]: 'در حال پردازش',
  [FILE_STATUS.FAILED]: 'خطا'
};

const STATUS_CLASSES = {
  [FILE_STATUS.COMPLETED]: 'success',
  [FILE_STATUS.PENDING]: 'pending',
  [FILE_STATUS.PROCESSING]: 'pending',
  [FILE_STATUS.FAILED]: 'failed'
};

const SWAL_CONFIGS = {
  confirmation: {
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    cancelButtonText: 'انصراف',
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  success: {
    icon: 'success',
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  error: {
    icon: 'error',
    customClass: {
      title: 'swal-persian',
      content: 'swal-persian',
      popup: 'swal-persian'
    }
  },
  toast: {
    toast: true,
    position: 'top-end',
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false,
    customClass: {
      title: 'swal-persian',
      popup: 'swal-persian'
    }
  }
};

const truncateFileName = (name) => {
  if (!name || name.length <= MAX_FILENAME_LENGTH) return name;
  
  const firstPart = name.slice(0, 5);
  const lastPart = name.slice(-6);
  return `${firstPart}...${lastPart}`;
};

const getStatusComponent = (status) => {
  const label = STATUS_LABELS[status] || 'نامشخص';
  const className = STATUS_CLASSES[status] || 'unknown';
  
  return (
    <div className={`fstate ${className}`}>
      {label}
    </div>
  );
};

const FileView = () => {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const [fileProp, setFileProp] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Persian moment configuration
  useMemo(() => {
    moment.loadPersian({ dialect: 'persian-modern', usePersianDigits: true });
  }, []);

  const formattedDate = useMemo(() => {
    if (!fileProp?.uploaded_at) return '';
    return moment(fileProp.uploaded_at)
      .locale('fa')
      .format('jD jMMMM - [ساعت] HH:mm');
  }, [fileProp?.uploaded_at]);

  const isCompleted = useMemo(() => 
    fileProp?.status === FILE_STATUS.COMPLETED, 
    [fileProp?.status]
  );

  const getFileData = useCallback(async () => {
    if (!fileId || fileId === '-1') {
      navigate('/files');
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/${fileId}/`);
      
      if (response.status === 401) {
        navigate('/login');
        return;
      }

      if (response.status === 404) {
        navigate('/files');
        return;
      }

      const data = await response.json();
      setFileProp(data);
    } catch (error) {
      console.error('Error fetching file:', error);
      navigate('/files');
    } finally {
      setIsLoading(false);
    }
  }, [fileId, navigate]);

  const showAlert = useCallback((config) => {
    return Swal.fire(config);
  }, []);

  const retranslateHandler = useCallback(async () => {
    const result = await showAlert({
      ...SWAL_CONFIGS.confirmation,
      title: 'آیا مطمئن هستید؟',
      text: "این فایل مجدداً ترجمه خواهد شد!",
      icon: 'warning',
      confirmButtonText: 'ترجمه مجدد'
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetchWithAuth(
        `${import.meta.env.VITE_API_URL}/translate/files/${fileId}/retranslate/`,
        { method: 'GET' }
      );

      if (response.status === 200) {
        await showAlert({
          ...SWAL_CONFIGS.success,
          title: 'درخواست ارسال شد!',
          text: 'فایل برای ترجمه مجدد ارسال شد.'
        });
        getFileData();
      } else if (response.status === 404) {
        showAlert({
          ...SWAL_CONFIGS.error,
          title: 'خطا!',
          text: 'فایل مورد نظر یافت نشد.'
        });
      } else {
        showAlert({
          ...SWAL_CONFIGS.error,
          title: 'خطا!',
          text: `خطا در ترجمه مجدد فایل. کد خطا: ${response.status}`
        });
      }
    } catch (error) {
      console.error('Error retranslating file:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: 'خطا!',
        text: `خطا در ترجمه مجدد فایل: ${error.message || 'خطای ناشناخته'}`
      });
    }
  }, [fileId, getFileData, showAlert]);

  const deleteFileHandler = useCallback(async () => {
    const result = await showAlert({
      ...SWAL_CONFIGS.confirmation,
      title: 'آیا مطمئن هستید؟',
      text: "این فایل حذف خواهد شد!",
      icon: 'warning',
      confirmButtonText: 'بله، حذف کن!'
    });

    if (!result.isConfirmed) return;

    try {
      const response = await fetchWithAuth(
        `${import.meta.env.VITE_API_URL}/translate/files/${fileId}/`,
        { method: 'DELETE' }
      );

      if (response.status === 204) {
        await showAlert({
          ...SWAL_CONFIGS.success,
          title: 'حذف شد!',
          text: 'فایل با موفقیت حذف شد.'
        });
        navigate('/files');
      } else {
        showAlert({
          ...SWAL_CONFIGS.error,
          title: 'خطا!',
          text: `خطا در حذف فایل. کد خطا: ${response.status}`
        });
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      showAlert({
        ...SWAL_CONFIGS.error,
        title: 'خطا!',
        text: `خطا در حذف فایل: ${error.message || 'خطای ناشناخته'}`
      });
    }
  }, [fileId, navigate, showAlert]);

  const fileDownload = useCallback(async () => {
    if (!fileId || fileId === '-1') {
      Swal.fire({
        ...SWAL_CONFIGS.toast,
        icon: 'error',
        title: 'خطا در دانلود فایل',
        text: 'شناسه فایل نامعتبر است'
      });
      return;
    }

    try {
      // Get access token
      const accessToken = sessionStorage.getItem("access_token") || localStorage.getItem("access_token");
      if (!accessToken) {
        Swal.fire({
          ...SWAL_CONFIGS.toast,
          icon: 'error',
          title: 'خطا در دانلود فایل',
          text: 'توکن دسترسی یافت نشد'
        });
        return;
      }

      // Direct fetch for file download to handle binary data properly
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/translate/files/${fileId}/download/`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        // Parse the JSON response to get the output_text
        const data = await response.json();
        
        if (data.output_text) {
          // Get the file format from environment variable, default to 'md'
          const fileFormat = import.meta.env.VITE_FILE_FORMAT || 'md';
          
          // Generate filename
          const fileName = fileProp?.file_name?.split('.')[0] || 'translated_file';
          const filename = `Translated_${fileName}.${fileFormat}`;
          
          // Create blob with the output_text content
          const blob = new Blob([data.output_text], { 
            type: fileFormat === 'md' ? 'text/markdown' : 'text/plain' 
          });
          
          // Create download link
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          
          // Trigger download
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          
          // Clean up
          URL.revokeObjectURL(url);
        } else {
          throw new Error('No output text found in response');
        }
      } else if (response.status === 401) {
        // Handle unauthorized access
        Swal.fire({
          ...SWAL_CONFIGS.toast,
          icon: 'error',
          title: 'خطا در دانلود فایل',
          text: 'دسترسی غیرمجاز'
        });
        navigate('/login');
      } else {
        // Handle other errors
        const errorData = await response.json().catch(() => ({}));
        Swal.fire({
          ...SWAL_CONFIGS.toast,
          icon: 'error',
          title: 'خطا در دانلود فایل',
          text: `پاسخ سرور: ${errorData.detail || `کد خطا ${response.status}`}`
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      Swal.fire({
        ...SWAL_CONFIGS.toast,
        icon: 'error',
        title: 'خطا در ارتباط',
        text: `خطا: ${error.message || 'خطای غیر منتظره'}`
      });
    }
  }, [fileId, fileProp?.file_name, navigate]);

  useEffect(() => {
    getFileData();
  }, [getFileData]);

  if (isLoading) {
    return (
      <div className="whole-container">
        <div className="loading-message">در حال بارگزاری...</div>
      </div>
    );
  }

  if (!fileProp) {
    return (
      <div className="whole-container">
        <div className="error-message">فایل یافت نشد</div>
      </div>
    );
  }

  return (
    <div className="whole-container">
      <div className="nav-bar">
        <div className="east">
          <span className='titleFiles'>فایل ها</span>
          <span className='currentFileName'>
            پرونده {truncateFileName(fileProp.file_name)}
          </span>
        </div>
        
        <div className="mini-nav">
          <Link to="/files">
            <button className='backBtn'>
              بازگشت
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
          </Link>
        </div>
      </div>

      <div className="mini-nav2">
        <div className="partial-1">
          <FontAwesomeIcon icon={faQuestion} className="question" /> 
          وضعیت پرونده: {getStatusComponent(fileProp.status)}
        </div>
        
        <div className="partial-2">
          <button 
            className="retranslateButt" 
            onClick={retranslateHandler}
            disabled={!isCompleted}
            title="ترجمه مجدد"
          >
            <FontAwesomeIcon icon={faRotate} />
          </button>
          
          <button 
            onClick={fileDownload} 
            disabled={!isCompleted}
            title="دانلود فایل ترجمه شده"
          >
            دانلود ترجمه
          </button>
          
          <button 
            className="deleteFile" 
            onClick={deleteFileHandler}
            title="حذف فایل"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
        
        <div className="partial-3">
          <FontAwesomeIcon icon={faClock} className="clock" /> 
          {formattedDate}
        </div>
      </div>

      {isCompleted && (
        <>
          <p className="translated">ترجمه ی متن شما:</p> 
          <div className="md-text">
            <Markdown>
              {fileProp.output_text}
            </Markdown>
          </div>
        </>
      )}
    </div>
  );
};

export default FileView;