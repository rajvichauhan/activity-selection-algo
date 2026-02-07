import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input } from './ui/BaseComponents';

const ActivityInput = ({ onAdd, onClear }) => {
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (start === '' || end === '') return;

        const s = parseInt(start);
        const eTime = parseInt(end);

        if (isNaN(s) || isNaN(eTime)) return;
        if (s >= eTime) {
            alert('End time must be greater than Start time');
            return;
        }

        onAdd({ start: s, end: eTime });
        setStart('');
        setEnd('');
    };

    return (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-xl flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    Add Activity
                </h2>
                <Button variant="ghost" onClick={onClear} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 px-3 text-sm">
                    <Trash2 size={16} /> Clear All
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                <Input
                    type="number"
                    label="Start Time"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    placeholder="0"
                    min="0"
                />
                <Input
                    type="number"
                    label="End Time"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    placeholder="10"
                    min="0"
                />
                <Button type="submit" className="mb-[1px]">
                    <Plus size={20} /> Add
                </Button>
            </form>
        </div>
    );
};

export default ActivityInput;
