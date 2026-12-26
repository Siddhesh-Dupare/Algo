
def twoSum(nums, target):
    storage = {}
    for i, num in enumerate(nums):
        required: int = target - num
        if required in storage:
            return [storage[required], i]
        storage[num] = i

    return [-1, -1]

nums = [ 2, 7, 11, 15 ]
target = 9
print(twoSum(nums, target))
