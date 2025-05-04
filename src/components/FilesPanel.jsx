import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import "../assets/css/files-panel.css";
import {faPlus, faHouseChimney, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import FileItem from "../components/FileItem.jsx"
import fetchWithAuth from './fetchjwt.js';
import { Link } from 'react-router-dom';
import Swal from "sweetalert2";

const filesPanel = () => {
    const [langs, setLangs] = useState({});
    const [files, setFiles] = useState([]); 
    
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
        
        
            setFiles(await response.json()); 
            return true;
        } catch (error) {
            console.error('Error fetching files:', error);
        }
    }

    useEffect(()=>{
        fetchFiles();
    }, []);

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

    return (
        <div className="whole-container">
            <div className="nav-bar">
                <div className="east">
                    <span  className='titleFiles'>
                        فایل ها
                    </span>

                    <button className='newFile'>
                        <FontAwesomeIcon className='plusIcon' icon={faPlus} />
                        افزودن فایل 
                    </button>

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

            </div>

            <div className="files">
                {files.map((file)=> (
                    <FileItem file={file} langs={langs} />

                ))}
            </div>


            
        </div>
    )

}

export default filesPanel;