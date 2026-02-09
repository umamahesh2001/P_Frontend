export const getErrorMessage = (error) => {
    if (error.response) {
        // Backend validation errors (express-validator)
        if (error.response.data && error.response.data.errors) {
            // Return the first error message for toast, or the whole array if needed
            // For now, let's return a summary or the first one, but we might want the full object for form mapping
            return error.response.data.errors.map(err => err.msg).join(', ');
        }

        // Backend simple error message
        if (error.response.data && error.response.data.error) {
            return error.response.data.error;
        }

        // Check for 'msg' field which was seen in some responses
        if (error.response.data && error.response.data.msg) {
            return error.response.data.msg;
        }
    }

    return error.message || 'An unexpected error occurred';
};

export const getFieldErrors = (error) => {
    if (error.response && error.response.data && error.response.data.errors) {
        // Transform [{ path: 'email', msg: '...' }] into { email: '...' }
        return error.response.data.errors.reduce((acc, curr) => {
            acc[curr.path] = curr.msg;
            return acc;
        }, {});
    }
    return {};
};
