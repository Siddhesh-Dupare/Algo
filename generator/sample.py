def find_duplicates(arr):
    # Step 1: Sort the array in-place (O(n log n))
    arr.sort()

    duplicates = []
    n = len(arr)

    # Step 2: Compare adjacent elements (O(n))
    for i in range(1, n):
        if arr[i] == arr[i - 1]:
            # Avoid adding the same duplicate more than once
            if len(duplicates) == 0 or duplicates[-1] != arr[i]:
                duplicates.append(arr[i])

    return duplicates


# Example Usage
arr = [4, 2, 7, 2, 8, 4, 4]
print("Array:", arr)
print("Duplicates:", find_duplicates(arr))
