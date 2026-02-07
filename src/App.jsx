import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, SkipForward, CheckCheck, SortAsc } from 'lucide-react';
import { Button } from './components/ui/BaseComponents';
import ActivityInput from './components/ActivityInput';
import Timeline from './components/Timeline';
import { sortActivities, solveActivitySelection } from './utils/AlgorithmLogic';
import { motion } from 'framer-motion';

function App() {
  const [activities, setActivities] = useState([
    { id: 1, start: 1, end: 4, label: 1 },
    { id: 2, start: 3, end: 5, label: 2 },
    { id: 3, start: 0, end: 6, label: 3 },
    { id: 4, start: 5, end: 7, label: 4 },
    { id: 5, start: 3, end: 9, label: 5 },
    { id: 6, start: 5, end: 9, label: 6 },
    { id: 7, start: 6, end: 10, label: 7 },
    { id: 8, start: 8, end: 11, label: 8 },
    { id: 9, start: 8, end: 12, label: 9 },
    { id: 10, start: 2, end: 14, label: 10 },
    { id: 11, start: 12, end: 16, label: 11 },
  ]);

  const [currentStep, setCurrentStep] = useState('input'); // 'input', 'sorted', 'solving', 'finished'
  const [algoState, setAlgoState] = useState({
    decisionIndex: -1,
    decisions: {},
    lastFinishTime: -1,
    currentActivityId: null,
    history: []
  });

  const [sortedList, setSortedList] = useState([]);

  // Add new activity
  const handleAddActivity = (act) => {
    if (currentStep !== 'input') reset();
    setActivities(prev => {
      const nextLabel = prev.length > 0 ? Math.max(...prev.map(a => a.label || 0)) + 1 : 1;
      return [...prev, { ...act, id: Date.now(), label: nextLabel }];
    });
  };

  const reset = () => {
    setCurrentStep('input');
    setSortedList([]);
    setAlgoState({
      decisionIndex: -1,
      decisions: {},
      lastFinishTime: -1,
      currentActivityId: null,
      history: []
    });
  };

  const startVisualization = () => {
    if (activities.length === 0) return;
    const sorted = sortActivities(activities);
    setSortedList(sorted);
    setCurrentStep('sorted');
  };

  const nextStep = () => {
    if (currentStep === 'sorted') {
      // Move to first step of solving
      setCurrentStep('solving');
      setAlgoState(prev => ({ ...prev, decisionIndex: 0 }));
      processDecision(0, sortedList);
    } else if (currentStep === 'solving') {
      const nextIndex = algoState.decisionIndex + 1;
      if (nextIndex >= sortedList.length) {
        setCurrentStep('finished');
        setAlgoState(prev => ({ ...prev, currentActivityId: null }));
        return;
      }
      setAlgoState(prev => ({ ...prev, decisionIndex: nextIndex }));
      processDecision(nextIndex, sortedList);
    }
  };

  const processDecision = (index, list) => {
    const activity = list[index];
    const { start, end, id } = activity;
    const isSelectable = start >= algoState.lastFinishTime || algoState.lastFinishTime === -1; // Correct initial logic: first item always selected if strictly greedy, or verify against time 0? Usually time starts at 0.
    // The standard Algo says: first sorted activity is always selected.
    // My previous logic: lastFinishTime starts at -1. 
    // If index 0 (sorted), start >= -1 is true.

    // HOWEVER: We need to update state based on *previous* step's result if we want step-by-step.
    // Actually, let's keep it simple: we calculate the result for *this* step now.

    setAlgoState(prev => {
      // Re-calculate to be safe or use state? 
      // Safe to rely on state as we process sequentially.
      const lastFinish = index === 0 ? -1 : prev.lastFinishTime;

      const shouldSelect = start >= (lastFinish === -1 ? 0 : lastFinish); // Assumes start time >= 0

      return {
        ...prev,
        currentActivityId: id,
        lastFinishTime: shouldSelect ? end : lastFinish,
        decisions: {
          ...prev.decisions,
          [id]: shouldSelect ? 'select' : 'reject'
        },
        history: [
          ...prev.history,
          shouldSelect
            ? `Selected activity (${start}-${end})`
            : `Rejected activity (${start}-${end}) - Overlaps with previous`
        ]
      };
    });
  };

  const autoFinish = () => {
    // Quickly run through remaining
    let state = { ...algoState };
    if (currentStep === 'input') {
      const sorted = sortActivities(activities);
      setSortedList(sorted);
      state.lastFinishTime = -1; // Reset
      // logic for auto solve
      let lastEnd = -1;
      const newDecisions = {};
      sorted.forEach(a => {
        if (a.start >= (lastEnd === -1 ? 0 : lastEnd)) {
          newDecisions[a.id] = 'select';
          lastEnd = a.end;
        } else {
          newDecisions[a.id] = 'reject';
        }
      });
      setAlgoState({
        decisionIndex: sorted.length,
        decisions: newDecisions,
        lastFinishTime: lastEnd,
        currentActivityId: null,
        history: ['Auto-solved all steps']
      });
      setCurrentStep('finished');
    } else {
      // If already started, just finish up
      // (Simplified for now: just reset and solve all)
      const sorted = sortedList.length ? sortedList : sortActivities(activities);
      setSortedList(sorted);
      let lastEnd = -1;
      const newDecisions = {};
      sorted.forEach(a => {
        if (a.start >= (lastEnd === -1 ? 0 : lastEnd)) {
          newDecisions[a.id] = 'select';
          lastEnd = a.end;
        } else {
          newDecisions[a.id] = 'reject';
        }
      });
      setAlgoState({
        decisionIndex: sorted.length,
        decisions: newDecisions,
        lastFinishTime: lastEnd,
        currentActivityId: null,
        history: ['Auto-solved remaining steps']
      });
      setCurrentStep('finished');
    }
  };


  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans selection:bg-cyan-500/30">
      <div className="max-w-6xl mx-auto flex flex-col gap-10">

        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent pb-2">
            Activity Selection
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Visualizing the Greedy Algorithm for finding the maximum number of non-overlapping activities.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Controls & Input */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <ActivityInput onAdd={handleAddActivity} onClear={() => setActivities([])} />

            {/* Control Panel */}
            <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-xl flex flex-col gap-4">
              <h3 className="text-lg font-bold text-slate-200 border-b border-white/10 pb-2">Controls</h3>

              {currentStep === 'input' && (
                <Button onClick={startVisualization} className="w-full py-4 text-lg">
                  <SortAsc size={20} /> Visualize (Sort & Start)
                </Button>
              )}

              {(currentStep === 'sorted' || currentStep === 'solving') && (
                <div className="grid grid-cols-2 gap-3">
                  <Button onClick={nextStep} variant="primary">
                    <Play size={20} className="fill-current" /> Next Step
                  </Button>
                  <Button onClick={autoFinish} variant="secondary">
                    <SkipForward size={20} /> Auto Finish
                  </Button>
                </div>
              )}

              {currentStep === 'finished' && (
                <Button onClick={reset} variant="primary" className="w-full">
                  <RotateCcw size={20} /> Reset
                </Button>
              )}

              <div className="text-xs text-slate-500 mt-2">
                <strong>Status:</strong> {currentStep === 'input' ? 'Waiting for input...' :
                  currentStep === 'sorted' ? 'Activities sorted by Finish Time.' :
                    currentStep === 'solving' ? 'Evaluating activities...' : 'Done.'}
              </div>
            </div>

            {/* Log */}
            <div className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex-1 max-h-[300px] overflow-y-auto">
              <h4 className="text-sm font-semibold text-slate-400 mb-2 sticky top-0 bg-slate-900/90 py-1">Algorithm Log</h4>
              <div className="flex flex-col gap-2 font-mono text-xs">
                {algoState.history.length === 0 ? <span className="text-slate-600 opacity-50">Log is empty...</span> :
                  algoState.history.map((entry, i) => (
                    <div key={i} className="border-l-2 border-slate-700 pl-2 py-1 text-slate-300">
                      {entry}
                    </div>
                  ))
                }
              </div>
            </div>
          </div>

          {/* Right Column: Visualization */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <Timeline
              activities={activities}
              sortedActivities={sortedList}
              stepState={algoState}
              currentStep={currentStep}
            />

            {/* Explanation Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-500/20 p-6 rounded-2xl"
            >
              <h3 className="font-bold text-blue-200 mb-2 text-lg">How it works</h3>
              <p className="text-slate-300 leading-relaxed">
                The <strong className="text-cyan-400">Activity Selection Problem</strong> uses a <em>greedy strategy</em>.
                1. Sort all activities by their <strong>Finish Time</strong> in ascending order.
                2. Select the first activity.
                3. Iterate through the rest: if an activity's <strong>Start Time</strong> is greater than or equal to the <strong>Finish Time</strong> of the last selected activity, select it.
              </p>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
