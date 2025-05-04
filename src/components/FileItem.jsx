import moment from 'moment-jalaali';
import { Link } from 'react-router-dom';

const FileItem = (props) => {
    moment.loadPersian({dialect: 'persian-modern', usePersianDigits: true});
    const date = moment(props.file.date)
    .locale('fa')
    .format('jD jMMMM - HH:mm');

    const faState = (st) => {

        if (st == "COMPLETED") {
            return (
                <div className="state success">
                    انجام شده
                </div>
            )
            
        } else if (st == "PENDING" || st == "PROCESSING") {
            return (
                <div className="state pending">
                    در حال پردازش
                </div>
            )
        } else if (st == "FAILED") {
            return (
                <div className="state failed">
                    خطا
                </div>
            )
        }
    }

    const from = props.langs?.find?.((lang) => lang.id == props.file.from_language) || {name:""};
    const to = props.langs?.find?.((lang) => lang.id == props.file.to_language) || {name:""};

    return (
        <Link to={`/files/${props.file.id}`}>

        <div className="fileItem">
            <div className="downBar">
                <div className="fileName">
                    {props.file.file_name}
                </div>
                <div className="fileDate">
                    {date}
                </div>
                <div className="statusBar ">
                    {faState(props.file.status)}
                    <div className="lang">
                        {from.name} to {to.name}
                    </div>
                </div>
            </div>

            <div className="downloadBtn">

            </div>
        </div>
        </Link>

    )
}

export default FileItem;