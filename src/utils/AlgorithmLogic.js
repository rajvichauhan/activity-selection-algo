/**
 * Sort activities by their finish time.
 * @param {Array} activities - Array of objects {id, start, end, label}
 * @returns {Array} - Sorted array
 */
export const sortActivities = (activities) => {
    return [...activities].sort((a, b) => a.end - b.end);
};

/**
 * Computes the steps for the greedy activity selection algorithm.
 * @param {Array} activities - The list of activities (must be sorted by end time for the algorithm to work, but we'll accept unsorted and sort them internally if needed, though visualization usually shows the sort step explicitly).
 * @returns {Object} - Result containing selected IDs and log of steps.
 */
export const solveActivitySelection = (activities) => {
    // Ensure we are working with a sorted list for the logic, 
    // but we map back to original IDs for consistency.
    const sorted = [...activities].sort((a, b) => a.end - b.end);

    const selectedIds = new Set();
    const steps = [];

    let lastFinishTime = -1;

    for (const activity of sorted) {
        if (activity.start >= lastFinishTime) {
            // Select this activity
            selectedIds.add(activity.id);
            steps.push({
                type: 'select',
                activityId: activity.id,
                reason: `Starts at ${activity.start} which is >= last finish time ${lastFinishTime === -1 ? '(none)' : lastFinishTime}.`,
                newFinishTime: activity.end
            });
            lastFinishTime = activity.end;
        } else {
            // Reject this activity
            steps.push({
                type: 'reject',
                activityId: activity.id,
                reason: `Starts at ${activity.start} which is < last finish time ${lastFinishTime}.`
            });
        }
    }

    return { selectedIds, steps };
};
