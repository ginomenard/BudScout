const communityUI = (() => {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const avatarStyles = {
    'Maya R.': ['#b6d8ac', '#ae613d', '#352322', '#e7ad4d', 'M8 26V17C8 4 29 4 30 17v11l-7-4V14c-4 5-9 6-15 6Z'],
    'Jordan T.': ['#e4bd9f', '#efac76', '#422f26', '#2c6451', 'M8 20V15C8 5 29 4 30 15v5l-5-5-5 2-5-2-3 5Z'],
    'Avery L.': ['#dbbcd4', '#9f5f43', '#2b242b', '#725194', 'M8 22c-4-7 0-14 5-14 3-5 10-5 13 0 6 0 8 8 3 13l-4-6-6 2-6-2Z'],
    'Devon K.': ['#b2c5e2', '#9d593d', '#292325', '#4e7481', 'M8 20V14C8 4 29 4 30 14v6l-4-6H13Z'],
    'Priya S.': ['#e8c2ac', '#c58055', '#30232a', '#ad6650', 'M8 27V15c0-12 22-12 22 0v12l-6-4v-9l-5 3-5-3v9Z'],
    'Sam B.': ['#c5cbb4', '#e9af80', '#815330', '#547243', 'M9 19V15c0-11 21-12 21 0v5l-5-6c-3 3-9 4-13 3Z'],
    You: ['#bad1d9', '#d58d61', '#403533', '#347b70', 'M8 20V15c0-6 4-10 11-10s12 4 12 10v4l-7-6c-4 4-9 5-16 7Z']
  };
  const iconPaths = {
    heart: 'M12 20s-8-4.8-8-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3c0 5.2-8 10-8 10Z',
    comment: 'M20 11.5a8 7.5 0 0 1-8 7.5H6l-3 2 1-5a7 7 0 0 1 0-4.5A8 7.5 0 0 1 12 4a8 7.5 0 0 1 8 7.5Z'
  };

  function svg(viewBox) {
    const element = document.createElementNS(svgNamespace, 'svg');
    element.setAttribute('viewBox', viewBox);
    element.setAttribute('aria-hidden', 'true');
    return element;
  }

  function path(data, fill) {
    const element = document.createElementNS(svgNamespace, 'path');
    element.setAttribute('d', data);
    if (fill) element.setAttribute('fill', fill);
    return element;
  }

  function avatar(author) {
    const [background, skin, hair, shirt, hairstyle] = Object.hasOwn(avatarStyles, author)
      ? avatarStyles[author] : avatarStyles.You;
    const element = svg('0 0 38 38');
    element.classList.add('community-avatar');
    element.style.backgroundColor = background;
    element.append(
      path('M2 38c1-7 8-10 17-10s16 3 17 10Z', shirt),
      path('M15 25h8v5c0 4-8 4-8 0Z', skin),
      path('M10 15c0-11 18-11 18 0v5c0 6-4 9-9 9s-9-3-9-9Z', skin),
      path(hairstyle, hair),
      path('M14 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0m8 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m-5 4c1.4 1 2.6 1 4 0-.4 2.6-3.6 2.6-4 0', '#362521')
    );
    return element;
  }

  function reaction(control, iconName, label, count) {
    const icon = svg('0 0 24 24');
    icon.append(path(iconPaths[iconName]));
    const countLabel = document.createElement('span');
    control.classList.add('community-reaction');
    control.append(icon, countLabel);
    const setCount = next => {
      countLabel.textContent = next;
      control.setAttribute('aria-label', label(next));
    };
    setCount(count);
    return setCount;
  }

  return { avatar, reaction };
})();
