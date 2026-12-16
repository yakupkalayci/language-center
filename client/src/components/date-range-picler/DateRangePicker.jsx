import { useState } from 'react'
import DatePicker, { registerLocale } from 'react-datepicker';
import { tr } from 'date-fns/locale';
import "react-datepicker/dist/react-datepicker.css";

registerLocale('tr', tr);

function DateRangePicker(props) {

  const { date, onDateChange } = props;
  const [dateRange, setDateRange] = useState([date.from, date.to]);

  const normalizeStart = (d) => {
    const n = new Date(d);
    n.setHours(0, 0, 0, 0);
    return n;
  };
  const normalizeEnd = (d) => {
    const n = new Date(d);
    n.setHours(23, 59, 59, 999);
    return n;
  };

  const handleDateChange = (update) => {
    setDateRange(update);
    if (update[0] && update[1]) {
      const from = normalizeStart(update[0]);
      const to = normalizeEnd(update[1]);
      onDateChange({ from, to });
    }
  };

  return (
    <div>
      {/* <div onClick={() => setIsOpen(true)}>
        {dateRange[0] && dateRange[1]
          ? `${dateRange[0].toLocaleDateString("tr-TR")} - ${dateRange[1].toLocaleDateString("tr-TR")}`
          : "Tarih seç"}
      </div> */}
      <DatePicker
        selectsRange={true}
        startDate={dateRange[0]}
        endDate={dateRange[1]}
        onChange={handleDateChange}
        locale={tr}
        dateFormat="dd MMM yyyy"
        maxDate={new Date()}
        monthsShown={2}
        isClearable={false}
        showPopperArrow={false}
      />
      <style jsx global>{`
                .react-datepicker {
                    font-family: inherit;
                    border-radius: 16px;
                    border: 1px solid #E1E0EC;
                    box-shadow: 0 16px 40px -12px rgba(39, 32, 99, 0.25);
                }
                .react-datepicker__header {
                    background-color: white;
                    border-bottom: 1px solid #EEEEF5;
                }
                .react-datepicker__day--selected,
                .react-datepicker__day--in-range {
                    background-color: #5845DE !important;
                    color: white !important;
                }
                .react-datepicker__day--in-selecting-range {
                    background-color: rgba(88, 69, 222, 0.5) !important;
                }
                .react-datepicker__day:hover {
                    background-color: #E7E5FF !important;
                }
                .react-datepicker-left {
                    left: -8px !important;
                }
                .react-datepicker-popper {
                  top: 8px;
                }
                .react-datepicker__month-container {
                  float: unset;
                }
                .react-datepicker__input-container input {
                  text-align: center;
                  height: 44px;
                  padding: 0 16px;
                  border-radius: 9999px;
                  width: 240px;
                  max-width: 100%;
                  border: 1px solid #E1E0EC;
                  background: #fff;
                  font-weight: 600;
                  color: #15142B;
                  cursor: pointer;
                }
            `}</style>
    </div>
  )
}

export default DateRangePicker;