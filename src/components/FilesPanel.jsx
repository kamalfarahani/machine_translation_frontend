import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { faPlus, faHouseChimney, faRotateRight, faFilter, faSort } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";

import "../assets/css/files-panel.css";
import "../assets/css/filters.css";
import FileItem from "../components/FileItem.jsx";
import fetchWithAuth from './fetchjwt.js';

const FILTER_TYPES = {
  DATE: 'date',
  NAME: 'name',
  STATE: 'state'
};

const FILTER_ORDERS = {
  ASC: 'asc',
  DESC: 'desc'
};

const STATUS_PRIORITY = {
  'COMPLETED': 1,
  'PROCESSING': 2,
  'PENDING': 3,
  'FAILED': 4
};

const SWAL_CONFIG = {
  toast: true,
  position: 'top-end',
  icon: 'success',
  timer: 3000,
  timerProgressBar: true,
  showConfirmButton: false,
  customClass: {
    title: 'swal-persian',
    popup: 'swal-persian'
  }
};

const FilesPanel = () => {
  const [langs, setLangs] = useState([]);
  const [files, setFiles] = useState([]);
  const [filterType, setFilterType] = useState(FILTER_TYPES.DATE);
  const [filterOrder, setFilterOrder] = useState(FILTER_ORDERS.ASC);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const fetchLanguages = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`);
      if (response.status === 401) {
        navigate('/login');
        return;
      }
      
      const data = await response.json();
      setLangs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching languages:', error);
    }
  }, [navigate]);

  const fetchFiles = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/`);
      if (response.status === 401) {
        navigate('/login');
        return false;
      }
      
      const filesData = await response.json();
      setFiles(Array.isArray(filesData) ? filesData : []);
      return true;
    } catch (error) {
      console.error('Error fetching files:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const sortedFiles = useMemo(() => {
    if (files.length === 0) return [];
    
    const sorted = [...files];
    
    switch (filterType) {
      case FILTER_TYPES.DATE:
        sorted.sort((a, b) => {
          const dateA = new Date(a.uploaded_at);
          const dateB = new Date(b.uploaded_at);
          return filterOrder === FILTER_ORDERS.ASC ? dateA - dateB : dateB - dateA;
        });
        break;
        
      case FILTER_TYPES.NAME:
        sorted.sort((a, b) => {
          const comparison = a.file_name.localeCompare(b.file_name);
          return filterOrder === FILTER_ORDERS.ASC ? comparison : -comparison;
        });
        break;
        
      case FILTER_TYPES.STATE:
        sorted.sort((a, b) => {
          const priorityA = STATUS_PRIORITY[a.status] || 5;
          const priorityB = STATUS_PRIORITY[b.status] || 5;
          return filterOrder === FILTER_ORDERS.ASC ? priorityA - priorityB : priorityB - priorityA;
        });
        break;
        
      default:
        break;
    }
    
    return sorted;
  }, [files, filterType, filterOrder]);

  const showSuccessMessage = useCallback(() => {
    Swal.fire({
      ...SWAL_CONFIG,
      title: 'لیست فایل ها به روز شد'
    });
  }, []);

  const reloadFiles = useCallback(async () => {
    const success = await fetchFiles();
    if (success) {
      showSuccessMessage();
    }
  }, [fetchFiles, showSuccessMessage]);

  const handleFilterTypeChange = useCallback((e) => {
    setFilterType(e.target.value);
  }, []);

  const handleFilterOrderChange = useCallback((e) => {
    setFilterOrder(e.target.value);
  }, []);

  useEffect(() => {
    fetchLanguages();
    fetchFiles();
  }, [fetchLanguages, fetchFiles]);

  return (
    <div className="whole-container">
      <div className="nav-bar">
        <div className="east">
          <span className='titleFiles'>فایل ها</span>
          <Link to="/files/add">
            <button className='newFile'>
              <FontAwesomeIcon className='plusIcon' icon={faPlus} />
              افزودن فایل 
            </button>
          </Link>
        </div>
        
        <div className="mini-nav">
          <button 
            className="reloadBtn" 
            onClick={reloadFiles}
            disabled={isLoading}
            title="بروزرسانی لیست فایل‌ها"
          >
            <FontAwesomeIcon icon={faRotateRight} />
          </button>

          <Link to="/dashboard">
            <button className='homeBtn' title="بازگشت به داشبورد">
              <FontAwesomeIcon icon={faHouseChimney} />
            </button>
          </Link>
        </div>
      </div>

      <div className="filters">
        <div className="filter">
          <FontAwesomeIcon icon={faFilter} id="ficon" />
          <label htmlFor="filter_type">ترتیب طبق</label>
          <select 
            name="filter_type" 
            id="filter_type"
            value={filterType}
            onChange={handleFilterTypeChange}
          >
            <option value={FILTER_TYPES.DATE}>تاریخ ارسال</option>
            <option value={FILTER_TYPES.NAME}>نام فایل</option>
            <option value={FILTER_TYPES.STATE}>وضعیت ترجمه</option>
          </select>
          <span id="spacer"> </span>
        </div>

        <div className="condition">
          <FontAwesomeIcon icon={faSort} id="sorticon" />
          <label htmlFor="filter_cond">روند</label>
          <select 
            name="filter_cond" 
            id="filter_cond"
            value={filterOrder}
            onChange={handleFilterOrderChange}
          >
            <option value={FILTER_ORDERS.ASC}>صعودی</option>
            <option value={FILTER_ORDERS.DESC}>نزولی</option>
          </select>
        </div>
      </div>

      <div className="files">
        {isLoading ? (
          <div className="loading-message">در حال بارگزاری...</div>
        ) : sortedFiles.length > 0 ? (
          sortedFiles.map((file) => (
            <FileItem key={file.id} file={file} langs={langs} />
          ))
        ) : (
          <div className="empty-message">فایلی یافت نشد</div>
        )}
      </div>
    </div>
  );
};

export default FilesPanel;