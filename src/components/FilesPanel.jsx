import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import "../assets/css/files-panel.css";
import "../assets/css/filters.css";
import {faPlus, faHouseChimney, faRotateRight, faFilter, faSort } from "@fortawesome/free-solid-svg-icons";
import FileItem from "../components/FileItem.jsx"
import fetchWithAuth from './fetchjwt.js';
import { Link } from 'react-router-dom';
import Swal from "sweetalert2";

const filesPanel = () => {
    const [langs, setLangs] = useState({});
    const [files, setFiles] = useState([]);
    const [filteredFiles, setFilteredFiles] = useState([]);
    const [filterType, setFilterType] = useState('date');
    const [filterOrder, setFilterOrder] = useState('asc');
    
    useEffect(()=>{
    const fetchLanguages = async () => {

        try {
        const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/languages/`, {      });
        if (response.status === 401) {
            window.location.href = '/login';
            return;
        }
        
        
        setLangs(await response.json()); 
        } catch (error) {
        console.error('Error fetching languages:', error);
        }
    };
    fetchLanguages();
    },[]);

    const fetchFiles = async () => {
        try {
            const response = await fetchWithAuth(`${import.meta.env.VITE_API_URL}/translate/files/`, {      });
            if (response.status === 401) {
                window.location.href = '/login';
                return;
        }
        
            const filesData = await response.json();
            setFiles(filesData);
            return true;
        } catch (error) {
            console.error('Error fetching files:', error);
        }
    }

    useEffect(()=>{
        fetchFiles();
    }, []);

    // Apply filters whenever files, filterType, or filterOrder changes
    useEffect(() => {
        if (files.length === 0) return;
        
        let sortedFiles = [...files];
        
        // Sort based on filter type
        if (filterType === 'date') {
            sortedFiles.sort((a, b) => {
                const dateA = new Date(a.uploaded_at);
                const dateB = new Date(b.uploaded_at);
                return filterOrder === 'asc' ? dateA - dateB : dateB - dateA;
            });
        } else if (filterType === 'name') {
            sortedFiles.sort((a, b) => {
                return filterOrder === 'asc' 
                    ? a.file_name.localeCompare(b.file_name)
                    : b.file_name.localeCompare(a.file_name);
            });
        } else if (filterType === 'state') {
            // Define status priority for sorting
            const statusPriority = {
                'COMPLETED': 1,
                'PROCESSING': 2,
                'PENDING': 3,
                'FAILED': 4
            };
            
            sortedFiles.sort((a, b) => {
                const priorityA = statusPriority[a.status] || 5;
                const priorityB = statusPriority[b.status] || 5;
                return filterOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
            });
        }
        
        setFilteredFiles(sortedFiles);
    }, [files, filterType, filterOrder]);

    const reloadFiles = async () => {
        const p = await fetchFiles();
        if (p==true) {

            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'success',
                    title: 'لیست فایل ها به روز شد',
                    timer: 3000,
                    timerProgressBar: true,
                    showConfirmButton: false,
                    customClass: {
                      title: 'swal-persian',
                      popup: 'swal-persian'
                    }
                });
            }
    }

    // Handle filter type change
    const handleFilterTypeChange = (e) => {
        setFilterType(e.target.value);
    };

    // Handle filter order change
    const handleFilterOrderChange = (e) => {
        setFilterOrder(e.target.value);
    };

    return (
        <div className="whole-container">
            <div className="nav-bar">
                <div className="east">
                    <span className='titleFiles'>
                        فایل ها
                    </span>

                    <Link to="/files/add" >
                    <button className='newFile'>
                        <FontAwesomeIcon className='plusIcon' icon={faPlus} />
                        افزودن فایل 
                    </button>
                    </Link>

                </div>
                
                <div className="mini-nav">
                    {/* <a href="#"></a> */}
                    <button className="reloadBtn" onClick={reloadFiles}>
                        <FontAwesomeIcon icon={faRotateRight } />
                    </button>


                    <Link to="/dashboard">
                        <button className='homeBtn'>
                            <FontAwesomeIcon icon={faHouseChimney } />
                        </button>
                    </Link>

                </div>

            </div>

            <div className="filters">
                <div className="filter">
                    <FontAwesomeIcon icon={faFilter} id="ficon" />
                    <label htmlFor="filter_type">
                        ترتیب طبق 
                    </label>
                    <select 
                        name="filter_type" 
                        id="filter_type"
                        value={filterType}
                        onChange={handleFilterTypeChange}
                    >
                        <option value="date">تاریخ ارسال</option>
                        <option value="name">نام فایل</option>
                        <option value="state">وضعیت ترجمه</option>
                    </select>
                    <span id="spacer"> </span>
                </div>

                <div className="condition">
                    <FontAwesomeIcon icon={faSort} id="sorticon" />

                    <label htmlFor="filter_cond">
                        روند
                    </label>

                    <select 
                        name="filter_cond" 
                        id="filter_cond"
                        value={filterOrder}
                        onChange={handleFilterOrderChange}
                    >
                        <option value="asc">صعودی</option>
                        <option value="dsc">نزولی</option>
                    </select>
                </div>
            </div>

            <div className="files">
                {filteredFiles.length > 0 ? 
                    filteredFiles.map((file) => (
                        <FileItem key={file.id} file={file} langs={langs} />
                    )) : 
                    files.map((file) => (
                        <FileItem key={file.id} file={file} langs={langs} />
                    ))
                }
            </div>
            
        </div>
    )
}

export default filesPanel;