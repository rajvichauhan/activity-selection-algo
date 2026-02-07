import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { clsx } from 'clsx';

const Timeline = ({ activities, sortedActivities, stepState, currentStep }) => {
    // Determine the max time to scale the timeline
    const maxTime = Math.max(...activities.map(a => a.end), 20); // Default to at least 20 if empty

    // Choose which list to display
    const displayList = currentStep === 'input' ? activities : sortedActivities;

    return (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-xl overflow-hidden flex flex-col gap-6 h-[450px]">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-200">Visualization Timeline (Vertical)</h2>
                <div className="flex gap-4 text-sm font-medium">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-cyan-500"></div> Pending
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div> Selected
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-700 border border-slate-600"></div> Rejected
                    </div>
                </div>
            </div>

            <div className="relative flex-1 overflow-hidden custom-scrollbar">
                {/* Dynamic height based on time range to avoid too much empty space, but enough to read */}
                <div className="relative w-full h-full h-[400px]">

                    {/* Chart Area Container - Starts AFTER the labels (e.g. 40px down) */}
                    <div className="absolute top-10 bottom-0 left-0 right-0">
                        {/* Time Axis (Left - Y-axis) */}
                        <div className="absolute inset-0 pointer-events-none z-0">
                            {Array.from({ length: maxTime + 2 }).map((_, i) => {
                                const topPercent = (i / (maxTime + 1)) * 100;
                                return (
                                    <div key={i} className="absolute w-full border-t border-slate-700/30" style={{ top: `${topPercent}%` }}>
                                        <span className="absolute -left-6 -top-2.5 text-xs text-slate-500 w-4 text-right">{i}</span>
                                        <span className="absolute -top-6 -top-2.5 text-xs text-slate-500 w-4 text-left">{i}</span>
                                    </div>
                                );
                            })}

                            {/* Dynamic Scan Line */}
                            {stepState?.lastFinishTime > -1 && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ top: `${(stepState.lastFinishTime / (maxTime + 1)) * 100}%`, opacity: 1 }}
                                    className="absolute w-full border-t-2 border-dashed border-cyan-400 z-20 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                                />
                            )}
                        </div>
                    </div>

                    {/* Columns Container */}
                    <div className="relative z-10 flex items-stretch h-full w-full px-8 gap-4 overflow-x-auto">
                        <AnimatePresence mode='popLayout'>
                            {displayList.map((activity, index) => {
                                const isProcessing = stepState?.currentActivityId === activity.id;
                                const result = stepState?.decisions[activity.id];

                                let bgColor = "bg-cyan-500/20 border-cyan-500/50 text-cyan-200";
                                if (result === 'select') bgColor = "bg-emerald-500/20 border-emerald-500/50 text-emerald-200";
                                if (result === 'reject') bgColor = "bg-slate-800 border-slate-600 text-slate-500 opacity-50";
                                if (isProcessing) bgColor = "bg-yellow-500/20 border-yellow-500 text-yellow-200 scale-[1.02]";

                                // Vertical calculations
                                const heightPercent = ((activity.end - activity.start) / (maxTime + 1)) * 100;
                                const topPercent = (activity.start / (maxTime + 1)) * 100;

                                return (
                                    <motion.div
                                        key={activity.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                        className="relative w-16 min-w-[64px] h-full flex flex-col group"
                                    >
                                        {/* Header: Label (fixed height 40px to match grid offset) */}
                                        <div className="h-10 shrink-0 flex items-center justify-center font-bold text-slate-400 text-sm border-b border-slate-700/50 mb-1">
                                            {activity.label}
                                        </div>

                                        {/* Chart Space: Rest of height */}
                                        <div className="relative flex-1 w-full">
                                            <div className="absolute w-full" style={{ top: `${topPercent}%`, height: `${heightPercent}%` }}>
                                                <div className={clsx(
                                                    "w-full h-full rounded-lg border flex flex-col items-center justify-center transition-all duration-500 relative hover:z-20",
                                                    bgColor
                                                )}>
                                                    <span className="text-[10px] font-mono font-bold opacity-70 mb-1">{activity.start}</span>
                                                    <span className="text-[10px] font-mono font-bold opacity-70 mt-1">{activity.end}</span>

                                                    {/* Hover Info */}
                                                    <div className="absolute opacity-0 group-hover:opacity-100 -top-12 bg-slate-900 text-white text-xs py-1 px-2 rounded border border-slate-700 whitespace-nowrap z-50 pointer-events-none px-2 shadow-xl">
                                                        Start: {activity.start} | End: {activity.end}
                                                    </div>

                                                    {/* Status Icon */}
                                                    {result === 'select' && <div className="absolute -right-2 -top-2 bg-slate-900 rounded-full"><CheckCircle2 size={16} className="text-emerald-400" /></div>}
                                                    {result === 'reject' && <div className="absolute -right-2 -top-2 bg-slate-900 rounded-full"><XCircle size={16} className="text-slate-500" /></div>}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>

                        {displayList.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center text-slate-500 italic">
                                No activities added.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {stepState?.lastFinishTime > -1 && (
                <div className="bg-slate-800/50 border border-slate-700 p-3 rounded-lg flex items-center gap-3 text-sm">
                    <span className="text-slate-400">Current Algorithm State:</span>
                    <span className="font-mono text-cyan-400">Last Finish Time = {stepState.lastFinishTime}</span>
                </div>
            )}
        </div>
    );
};

export default Timeline;
