def get_activities():
    activities = []
    n = int(input("Enter number of activities: "))
    for i in range(n):
        while True:
            try:
                s, f = map(int, input(f"Activity {i+1} (start finish): ").split())
                if s > f:
                    print("Start time must be <= finish time.")
                    continue
                activities.append((s, f))
                break
            except ValueError:
                print("Enter valid integers.")
    return activities


def activity_selection(activities):
    """
    Greedy Algorithm based on earliest finish time
    Time Complexity: O(n log n)
    """
    activities.sort(key=lambda x: x[1])
    selected = []
    last_finish = -float('inf')

    for start, finish in activities:
        if start >= last_finish:
            selected.append((start, finish))
            last_finish = finish

    return selected


def display_process(activities, selected):
    print("\nSorted Activities:", activities)
    print("Selected Activities:", selected)
    print("Maximum number of activities:", len(selected))


def main():
    activities = get_activities()
    selected = activity_selection(activities)
    display_process(activities, selected)


if __name__ == "__main__":
    main()
