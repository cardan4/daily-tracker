/**
 * Daily inspirational New Testament quotations (public-domain KJV/WEB-aligned wording).
 * Rotates deterministically by calendar date so each day features its own verse.
 */
(function () {
  const NT_VERSES = [
    { ref: 'Philippians 4:13', text: 'I can do all things through Christ who strengthens me.' },
    { ref: 'Galatians 5:22-23', text: 'But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, and self-control.' },
    { ref: '1 Corinthians 6:19-20', text: 'Do you not know that your body is a temple of the Holy Spirit who is in you? Therefore glorify God in your body.' },
    { ref: 'Hebrews 12:1', text: 'Let us lay aside every weight and the sin that clings so closely, and let us run with endurance the race set before us.' },
    { ref: '2 Timothy 1:7', text: 'For God has not given us a spirit of fear, but of power and of love and of self-control.' },
    { ref: 'Romans 12:2', text: 'Do not be conformed to this world, but be transformed by the renewing of your mind.' },
    { ref: 'Galatians 6:9', text: 'Let us not grow weary of doing good, for in due season we will reap, if we do not give up.' },
    { ref: '1 Corinthians 9:25', text: 'Every athlete exercises self-control in all things. They do it to receive a perishable wreath, but we an imperishable.' },
    { ref: 'Matthew 11:28', text: 'Come to me, all who labor and are heavy laden, and I will give you rest.' },
    { ref: '1 Corinthians 10:31', text: 'So whether you eat or drink, or whatever you do, do all to the glory of God.' },
    { ref: 'Philippians 4:6-7', text: 'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.' },
    { ref: 'Hebrews 12:11', text: 'For the moment all discipline seems painful rather than pleasant, but later it yields the peaceful fruit of righteousness.' },
    { ref: 'Romans 8:37', text: 'No, in all these things we are more than conquerors through him who loved us.' },
    { ref: '2 Corinthians 12:9', text: 'My grace is sufficient for you, for my power is made perfect in weakness.' },
    { ref: '1 Corinthians 16:13-14', text: 'Be watchful, stand firm in the faith, act with courage, be strong. Let all that you do be done in love.' },
    { ref: 'Matthew 6:33', text: 'Seek first the kingdom of God and his righteousness, and all these things will be added to you.' },
    { ref: 'Philippians 3:13-14', text: 'Forgetting what lies behind and straining forward to what lies ahead, I press on toward the goal.' },
    { ref: 'Romans 12:1', text: 'Present your bodies as a living sacrifice, holy and acceptable to God, which is your spiritual worship.' },
    { ref: 'Colossians 3:23', text: 'Whatever you do, work heartily, as for the Lord and not for men.' },
    { ref: 'James 1:12', text: 'Blessed is the one who remains steadfast under trial, for when they have stood the test they will receive the crown of life.' },
    { ref: '1 Peter 5:7', text: 'Cast all your anxieties on him, because he cares for you.' },
    { ref: 'John 14:27', text: 'Peace I leave with you; my peace I give to you. Let not your hearts be troubled, neither let them be afraid.' },
    { ref: 'Ephesians 2:10', text: 'For we are his workmanship, created in Christ Jesus for good works, which God prepared beforehand, that we should walk in them.' },
    { ref: '1 Corinthians 10:13', text: 'God is faithful, and he will not let you be tempted beyond your ability, but with the temptation will also provide the way of escape.' },
    { ref: '2 Corinthians 4:16', text: 'So we do not lose heart. Though our outer self is wasting away, our inner self is being renewed day by day.' },
    { ref: 'Romans 5:3-4', text: 'We rejoice in our sufferings, knowing that suffering produces endurance, and endurance produces character, and character produces hope.' },
    { ref: 'Matthew 5:14', text: 'You are the light of the world. A city set on a hill cannot be hidden.' },
    { ref: 'Philippians 4:8', text: 'Whatever is true, honorable, just, pure, lovely, and commendable—think about these things.' },
    { ref: 'James 1:2-3', text: 'Count it all joy when you meet trials of various kinds, for the testing of your faith produces steadfastness.' },
    { ref: '1 Peter 4:7', text: 'Therefore be self-controlled and sober-minded for the sake of your prayers.' },
    { ref: 'John 16:33', text: 'In the world you will have tribulation. But take heart; I have overcome the world.' },
    { ref: 'Romans 15:13', text: 'May the God of hope fill you with all joy and peace in believing, so that by the power of the Holy Spirit you may abound in hope.' },
    { ref: 'Ephesians 4:23-24', text: 'Be renewed in the spirit of your minds, and put on the new self, created after the likeness of God.' },
    { ref: '1 Thessalonians 5:16-18', text: 'Rejoice always, pray without ceasing, give thanks in all circumstances.' },
    { ref: 'Hebrews 10:36', text: 'For you have need of endurance, so that when you have done the will of God you may receive what is promised.' },
    { ref: '2 Peter 1:5-6', text: 'Make every effort to supplement your faith with virtue, and virtue with knowledge, and knowledge with self-control.' },
    { ref: 'Titus 2:11-12', text: 'The grace of God has appeared, training us to renounce ungodliness and worldly passions, and to live self-controlled, upright lives.' },
    { ref: 'Luke 16:10', text: 'One who is faithful in a very little is also faithful in much.' },
    { ref: 'Matthew 19:26', text: 'With man this is impossible, but with God all things are possible.' },
    { ref: '1 John 4:4', text: 'Little children, you are from God and have overcome them, for he who is in you is greater than he who is in the world.' },
    { ref: 'Mark 11:24', text: 'Whatever you ask in prayer, believe that you have received it, and it will be yours.' },
    { ref: 'Colossians 3:15', text: 'Let the peace of Christ rule in your hearts, to which indeed you were called in one body. And be thankful.' },
    { ref: 'Romans 8:28', text: 'We know that for those who love God all things work together for good.' },
    { ref: 'James 4:8', text: 'Draw near to God, and he will draw near to you.' },
    { ref: '2 Corinthians 5:17', text: 'Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come.' }
  ];

  function dayOfYearIndex(dateStr) {
    const parts = (dateStr || '').split('-').map(Number);
    const d = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2]) : new Date();
    const start = new Date(d.getFullYear(), 0, 0);
    const diff = d - start + ((start.getTimezoneOffset() - d.getTimezoneOffset()) * 60 * 1000);
    const dayNum = Math.floor(diff / 86400000);
    return (dayNum + d.getFullYear()) % NT_VERSES.length;
  }

  window.Verses = {
    list: NT_VERSES,
    getIndexForDate(dateStr) {
      return dayOfYearIndex(dateStr);
    },
    getByIndex(idx) {
      const safe = ((idx % NT_VERSES.length) + NT_VERSES.length) % NT_VERSES.length;
      return { ...NT_VERSES[safe], index: safe };
    },
    getForDate(dateStr, offset = 0) {
      return this.getByIndex(dayOfYearIndex(dateStr) + offset);
    }
  };
})();
