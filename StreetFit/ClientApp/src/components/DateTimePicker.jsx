import React, { useState, useEffect } from 'react';

export default function DateTimePicker({ value, onChange }) {
  const [currentDate, setCurrentDate] = useState(value ? new Date(value) : new Date());
  const [selectedDay, setSelectedDay] = useState(value ? new Date(value) : null);
  const [selectedHour, setSelectedHour] = useState(() => {
    if (value) {
      let h = new Date(value).getHours();
      if (h === 0) h = 12;
      else if (h > 12) h -= 12;
      return h.toString().padStart(2, '0');
    }
    return '09';
  });
  const [selectedMinute, setSelectedMinute] = useState(value ? new Date(value).getMinutes().toString().padStart(2, '0') : '00');
  const [selectedAmPm, setSelectedAmPm] = useState(() => {
    if (value) {
      return new Date(value).getHours() >= 12 ? 'PM' : 'AM';
    }
    return 'AM';
  });

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day) => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDay(newDate);
    updateValue(newDate, selectedHour, selectedMinute, selectedAmPm);
  };

  const handleHourClick = (hour) => {
    setSelectedHour(hour);
    if (selectedDay) {
      updateValue(selectedDay, hour, selectedMinute, selectedAmPm);
    }
  };

  const handleMinuteClick = (minute) => {
    setSelectedMinute(minute);
    if (selectedDay) {
      updateValue(selectedDay, selectedHour, minute, selectedAmPm);
    }
  };

  const handleAmPmClick = (ampm) => {
    setSelectedAmPm(ampm);
    if (selectedDay) {
      updateValue(selectedDay, selectedHour, selectedMinute, ampm);
    }
  };

  const updateValue = (date, hour, minute, ampm) => {
    const newDateTime = new Date(date);
    let h24 = parseInt(hour, 10);
    if (ampm === 'PM' && h24 < 12) h24 += 12;
    if (ampm === 'AM' && h24 === 12) h24 = 0;
    
    newDateTime.setHours(h24);
    newDateTime.setMinutes(parseInt(minute, 10));
    // Adjust for timezone offset to get local ISO string format like 'YYYY-MM-DDTHH:mm'
    const offset = newDateTime.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(newDateTime - offset)).toISOString().slice(0, 16);
    onChange(localISOTime);
  };

  const renderDays = () => {
    const days = [];
    const today = new Date();
    
    // Empty cells for days before the 1st of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="text-center py-2 text-gray-600"></div>);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const isPast = dateToCheck.setHours(0,0,0,0) < today.setHours(0,0,0,0);
      const isSelected = selectedDay && 
                         selectedDay.getDate() === i && 
                         selectedDay.getMonth() === currentDate.getMonth() && 
                         selectedDay.getFullYear() === currentDate.getFullYear();
      
      days.push(
        <button
          key={i}
          type="button"
          disabled={isPast}
          onClick={() => handleDayClick(i)}
          className={`text-center py-2 text-sm font-bold rounded-lg transition-colors
            ${isSelected ? 'bg-brand-500 text-street-900 shadow-[0_0_10px_rgba(204,255,0,0.4)]' : 
              isPast ? 'text-gray-600 cursor-not-allowed' : 'text-gray-300 hover:bg-street-800'}`}
        >
          {i}
        </button>
      );
    }
    return days;
  };

  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const minutes = ['00', '15', '30', '45'];
  const ampmOptions = ['AM', 'PM'];

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="flex flex-col md:flex-row bg-street-950 border border-street-200 rounded-xl overflow-hidden shadow-2xl max-w-2xl">
      
      {/* Calendar Section */}
      <div className="flex-1 p-6 border-b md:border-b-0 md:border-r border-street-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-white font-bold text-lg">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <div className="flex gap-2">
            <button type="button" onClick={handlePrevMonth} className="p-2 hover:bg-street-800 rounded-md text-gray-400 hover:text-white transition-colors">
              &lt;
            </button>
            <button type="button" onClick={handleNextMonth} className="p-2 hover:bg-street-800 rounded-md text-gray-400 hover:text-white transition-colors">
              &gt;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="text-center text-xs font-bold text-gray-500 uppercase">{day}</div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {renderDays()}
        </div>
      </div>

      {/* Time Section */}
      <div className="flex w-full md:w-64 bg-street-900 shrink-0">
        {/* Hours */}
        <div className="flex-1 border-r border-street-200 flex flex-col h-64 md:h-auto">
          <div className="text-center py-3 text-xs font-bold text-gray-500 uppercase border-b border-street-200 bg-street-950">Hr</div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {hours.map(hr => (
              <button
                key={hr}
                type="button"
                onClick={() => handleHourClick(hr)}
                className={`w-full py-2 text-sm font-bold rounded-md transition-colors ${selectedHour === hr ? 'bg-brand-500 text-street-900' : 'text-gray-400 hover:bg-street-800 hover:text-white'}`}
              >
                {hr}
              </button>
            ))}
          </div>
        </div>

        {/* Minutes */}
        <div className="flex-1 border-r border-street-200 flex flex-col h-64 md:h-auto">
          <div className="text-center py-3 text-xs font-bold text-gray-500 uppercase border-b border-street-200 bg-street-950">Min</div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {minutes.map(min => (
              <button
                key={min}
                type="button"
                onClick={() => handleMinuteClick(min)}
                className={`w-full py-2 text-sm font-bold rounded-md transition-colors ${selectedMinute === min ? 'bg-brand-500 text-street-900' : 'text-gray-400 hover:bg-street-800 hover:text-white'}`}
              >
                {min}
              </button>
            ))}
          </div>
        </div>

        {/* AM/PM */}
        <div className="flex-1 flex flex-col h-64 md:h-auto">
          <div className="text-center py-3 text-xs font-bold text-gray-500 uppercase border-b border-street-200 bg-street-950">AM/PM</div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
            {ampmOptions.map(ampm => (
              <button
                key={ampm}
                type="button"
                onClick={() => handleAmPmClick(ampm)}
                className={`w-full py-2 text-sm font-bold rounded-md transition-colors ${selectedAmPm === ampm ? 'bg-brand-500 text-street-900' : 'text-gray-400 hover:bg-street-800 hover:text-white'}`}
              >
                {ampm}
              </button>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #111111; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CCFF00; 
        }
      `}</style>
    </div>
  );
}
