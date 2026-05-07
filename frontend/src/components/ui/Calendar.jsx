import { DatePicker } from "@mantine/dates";
import { useClickOutside } from "@mantine/hooks";
import { useEffect, useState} from "react";
import {getLeaveTypeColorLowOpacity} from "../../utils/colorsUtils";
import {getFreeDays} from "../../api/LeaveApi";

export default function LeaveCalendar({onDaysCalculated, onRangeSelect, ranges = []})
{
    const [freeDays, setFreeDays] = useState([]);
    const [value, setValue] = useState([null, null]);
    const now = new Date();
    const lastAllowedMonth = new Date(now.getFullYear(), now.getMonth() + 7, 0);

    useEffect(() => {
        getFreeDays().then(data => setFreeDays(data));
    }, []);

    const calculateRequestedDays = (start, end) => {
        if (!start || !end) return 0;

        const startDate = start instanceof Date ? start : new Date(start.date || start);
        const endDate = end instanceof Date ? end : new Date(end.date || end);

        if (startDate > endDate) return 0;

        let count = 0;
        const current = new Date(startDate);

        while (current <= endDate) {
            const dayOfWeek = current.getDay();
            const currentStr = current.toISOString().split("T")[0];

            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const isFreeDay = freeDays.find((f) => f.date === currentStr);

            if (!isWeekend && !isFreeDay) {
                count++;
            }
            current.setDate(current.getDate() + 1);
        }

        return count;
    };

    useEffect(() => {
        const [start, end] = value;
        if (start && end) {
            const requestedDays = calculateRequestedDays(start, end);

            if (onDaysCalculated) onDaysCalculated(requestedDays);
            if (onRangeSelect) onRangeSelect([start, end]);
        }
    }, [value, freeDays]);

    const getFreeDayProps = (day) => {
        const currentDate = day instanceof Date ? day : new Date(day.date || day);
        if (isNaN(currentDate)) return {};

        const isoDate = currentDate.toISOString().split("T")[0];
        const freeDay = freeDays.find((f) => f.date === isoDate);

        if (!freeDay) return {};
        return {
            style: {
                color: "var(--mantine-color-red-6)",
                fontWeight: "bold",
            },
            title: freeDay.name,
        };
    };

    const getBookedProps = (day) => {
        const d = day instanceof Date ? day : new Date(day.date || day);

        for (const r of ranges)
        {
            if (!r.start || !r.end) continue;
            if (d >= r.start && d <= r.end)
            {
                const isFirst = d.toDateString() === r.start.toDateString();
                const isLast  = d.toDateString() === r.end.toDateString();

                //const bg = r.variant === 'past' ? leaveTypeColorsPast[r.leaveTypeId] : leaveTypeColors[r.leaveTypeId];
                const bg = getLeaveTypeColorLowOpacity(r.leaveTypeId, r.leaveTypeTemplateId);

                return {
                    inRange: true,
                    firstInRange: isFirst,
                    lastInRange: isLast,
                    style: {
                        backgroundColor: bg,
                        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.04)',
                    },
                    title: [r.personName, r.leaveTypeName].filter(Boolean).join(' – ')
                };
            }
        }
        return {};
    };

    const getDayProps = (day) => {
        const booked = getBookedProps(day);
        const freeday = getFreeDayProps(day);
        return {
            ...booked,
            style: { ...(booked.style || {}), ...(freeday.style || {}) },
            title: [booked.title, freeday.title].filter(Boolean).join(' • ') || undefined,
        };
    };

    const wrapperRef = useClickOutside(() => {  //daca folosesc asta cand vr sa schimb, tipul de concediu se deselecteaza
        if (value[0] || value[1]) setValue([null, null]);
    });

    return (
        <div>
            <DatePicker
                type = "range"
                allowSingleDateInRange
                value = {value}
                onChange = {setValue}
                getDayProps={getDayProps}
                allowDeselect
                highlightToday
                maxDate = {lastAllowedMonth}
            />
        </div>
    );
}
