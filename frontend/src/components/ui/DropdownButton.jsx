import { Select } from '@mantine/core';
import {useEffect, useState} from "react";
import {getActiveLeaveTypes} from "../../api/LeaveApi";

export default function LeaveTypeButton({ value, onChange }) {

    const [leaveTypes, setLeaveTypes] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                const data = await getActiveLeaveTypes();
                setLeaveTypes(data.map(x => ({
                    value: String(x.leaveTypeId),
                    label: x.name
                })));
            } catch (err) {
                console.error("Eroare la preluarea tipurilor de concediu:", err);
            }
        })();
    }, []);


    return (
        <Select
            //label="Tip concediu"
            placeholder="Alege tipul de concediu"
            data={leaveTypes}
            value={value}
            onChange={(v) => {
                const opt = leaveTypes.find(o => o.value === v) || null;
                onChange(v, opt?.label ?? null);
            }}
        />
    );
}