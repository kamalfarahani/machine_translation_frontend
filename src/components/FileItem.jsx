import moment from 'moment-jalaali';
import { Link } from 'react-router-dom';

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

const FileItem = (props) => {
    moment.loadPersian({dialect: 'persian-modern', usePersianDigits: true});
    const date = moment(props.file.uploaded_at)
    .locale('fa')
    .format('jD jMMMM - HH:mm');
    // console.log("date: "+ String( props.file.stringif);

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
                <div className="fileName" title={props.file.file_name}>
                    {failSafeName( props.file.file_name)}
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