export function calculateCandidateProfileCompletion(profile) {
  if (!profile) return 0;

  const requiredFields = [
    'profilePicture',
    'contact',
    'address',
    'education',
    'experience',
    'topSkills',
    'certificates',
    'resume',
    'portfolio',
  ];

  let filled = 0;

  requiredFields.forEach(field => {
    const value = profile[field];
    if (Array.isArray(value)) {
      if (value.length > 0) filled++;
    } else if (typeof value === 'string') {
      if (value.trim() !== '') filled++;
    } else if (value) {
      filled++;
    }
  });

  return Math.round((filled / requiredFields.length) * 100);
}
