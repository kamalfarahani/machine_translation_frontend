import moment from 'moment-jalaali';
import { Link } from 'react-router-dom';
 import { useMemo } from 'react';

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
    <div className={`state ${className}`}>
      {label}
    </div>
  );
};

const findLanguageById = (languages, id) => {
  return languages?.find(lang => lang.id === id) || { name: '' };
};

const FileItem = ({ file, langs }) => {
  const formattedDate = useMemo(() => {
    moment.loadPersian({ dialect: 'persian-modern', usePersianDigits: true });
    return moment(file.uploaded_at)
      .locale('fa')
      .format('jD jMMMM - HH:mm');
  }, [file.uploaded_at]);

  const fromLanguage = useMemo(() => 
    findLanguageById(langs, file.from_language), 
    [langs, file.from_language]
  );

  const toLanguage = useMemo(() => 
    findLanguageById(langs, file.to_language), 
    [langs, file.to_language]
  );

  const truncatedFileName = useMemo(() => 
    truncateFileName(file.file_name), 
    [file.file_name]
  );

  return (
    <Link to={`/files/${file.id}`}>
      <div className="fileItem">
        <div className="downBar">
          <div className="fileName" title={file.file_name}>
            {truncatedFileName}
          </div>
          <div className="fileDate">
            {formattedDate}
          </div>
          <div className="statusBar">
            {getStatusComponent(file.status)}
            <div className="lang">
              {fromLanguage.name} to {toLanguage.name}
            </div>
          </div>
        </div>
        <div className="downloadBtn">
          {/* Download functionality can be added here */}
        </div>
      </div>
    </Link>
  );
};

export default FileItem;