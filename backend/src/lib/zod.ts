import { z } from 'zod';

/**
 * Friendly default messages for every validation rule, so a form never shows
 * "Invalid input: expected string, received undefined". Schemas can still pass their own message.
 */
z.config({
  customError: issue => {
    switch (issue.code) {
      case 'invalid_type':
        if (issue.input === undefined || issue.input === null || issue.input === '') return 'This is required.';
        if (issue.expected === 'number' || issue.expected === 'int') return 'Enter a number.';
        if (issue.expected === 'boolean') return 'Choose yes or no.';
        if (issue.expected === 'date') return 'Enter a valid date.';
        return 'This value isn’t valid.';
      case 'too_small':
        if (issue.origin === 'string') return Number(issue.minimum) <= 1 ? 'This is required.' : `Please enter at least ${issue.minimum} characters.`;
        if (issue.origin === 'array') return `Please choose at least ${issue.minimum}.`;
        return `This must be at least ${issue.minimum}.`;
      case 'too_big':
        if (issue.origin === 'string') return `Please keep this under ${Number(issue.maximum) + 1} characters.`;
        if (issue.origin === 'array') return `Please choose at most ${issue.maximum}.`;
        return `This must be at most ${issue.maximum}.`;
      case 'invalid_format':
        if (issue.format === 'email') return 'Enter a valid email address.';
        if (issue.format === 'url') return 'Enter a valid link.';
        if (issue.format === 'date') return 'Enter a valid date.';
        return 'This value isn’t valid.';
      case 'invalid_value':
        return 'Please choose one of the options.';
      case 'unrecognized_keys':
        return 'This request has details we don’t recognise.';
      default:
        return 'This value isn’t valid.';
    }
  },
});

export { z };
