/**
 * 内置圣诞水晶八音盒音乐引擎（纯 Web Audio API 合成，零外链依赖，微信内置浏览器稳定播放）
 * 收录三首经典圣诞八音盒旋律自动循环：
 * 1. We Wish You a Merry Christmas
 * 2. Silent Night（平安夜）
 * 3. Jingle Bells（铃儿响叮当）
 */

(function (global) {
  'use strict';

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // 每条音符: [主旋律 MIDI（null为休止）, 拍数, 可选和弦低音 MIDI]
  const SONGS = [
    {
      name: 'We Wish You a Merry Christmas',
      bpm: 126,
      notes: [
        [62, 1, null],
        [67, 1, 55], [67, 0.5, null], [69, 0.5, null], [67, 0.5, null], [66, 0.5, null],
        [64, 1, 52], [64, 1, null], [64, 1, null],
        [69, 1, 57], [69, 0.5, null], [71, 0.5, null], [69, 0.5, null], [67, 0.5, null],
        [66, 1, 50], [62, 1, null], [62, 1, null],
        [71, 1, 55], [71, 0.5, null], [72, 0.5, null], [71, 0.5, null], [69, 0.5, null],
        [67, 1, 52], [64, 1, null], [62, 0.5, null], [62, 0.5, null],
        [64, 1, 48], [69, 1, 50], [66, 1, 50],
        [67, 2.5, 55], [null, 0.5, null],
        // B 段
        [62, 1, null],
        [67, 1, 55], [67, 1, null], [67, 1, null],
        [66, 2, 50], [66, 1, null],
        [67, 1, 52], [66, 1, null], [64, 1, null],
        [62, 2, 50], [69, 1, null],
        [71, 1, 55], [69, 1, 54], [67, 1, 52],
        [74, 1, 50], [62, 1, null], [62, 0.5, null], [62, 0.5, null],
        [64, 1, 48], [69, 1, 50], [66, 1, 50],
        [67, 3, 55], [null, 1, null]
      ]
    },
    {
      name: 'Silent Night',
      bpm: 88,
      notes: [
        [67, 1.5, 48], [69, 0.5, null], [67, 1, null],
        [64, 3, 48],
        [67, 1.5, 48], [69, 0.5, null], [67, 1, null],
        [64, 3, 48],
        [74, 2, 55], [74, 1, null],
        [71, 3, 55],
        [72, 2, 48], [72, 1, null],
        [67, 3, 48],
        [69, 2, 53], [69, 1, null],
        [72, 1.5, 53], [71, 0.5, null], [69, 1, null],
        [67, 1.5, 48], [69, 0.5, null], [67, 1, null],
        [64, 3, 48],
        [74, 2, 55], [74, 1, null],
        [77, 1.5, 55], [74, 0.5, null], [71, 1, null],
        [72, 3, 48],
        [76, 3, 48],
        [72, 1.5, 48], [67, 0.5, null], [64, 1, null],
        [67, 1.5, 55], [65, 0.5, null], [62, 1, null],
        [60, 4, 48], [null, 1, null]
      ]
    },
    {
      name: 'Jingle Bells',
      bpm: 138,
      notes: [
        [64, 1, 48], [64, 1, null], [64, 2, 55],
        [64, 1, 48], [64, 1, null], [64, 2, 55],
        [64, 1, 48], [67, 1, null], [60, 1.5, 48], [62, 0.5, null],
        [64, 4, 48],
        [65, 1, 53], [65, 1, null], [65, 1.5, 53], [65, 0.5, null],
        [65, 1, 48], [64, 1, null], [64, 1, 48], [64, 0.5, null], [64, 0.5, null],
        [64, 1, 50], [62, 1, null], [62, 1, 55], [64, 1, null],
        [62, 2, 55], [67, 2, 55],
        [64, 1, 48], [64, 1, null], [64, 2, 55],
        [64, 1, 48], [64, 1, null], [64, 2, 55],
        [64, 1, 48], [67, 1, null], [60, 1.5, 48], [62, 0.5, null],
        [64, 4, 48],
        [65, 1, 53], [65, 1, null], [65, 1.5, 53], [65, 0.5, null],
        [65, 1, 48], [64, 1, null], [64, 1, 48], [64, 0.5, null], [64, 0.5, null],
        [67, 1, 55], [67, 1, null], [65, 1, 55], [62, 1, null],
        [60, 3.5, 48], [null, 1, null]
      ]
    }
  ];

  class ChristmasMusicBox {
    constructor(options = {}) {
      this.onNote = typeof options.onNote === 'function' ? options.onNote : () => {};
      this.onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : () => {};

      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
      this.isPlaying = false;
      this.songIndex = 0;
      this.noteIndex = 0;
      this.timerId = null;
      this.nextNoteTime = 0;
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      // 总音量 + 柔润低通滤镜 + 空间感回响
      const master = this.ctx.createGain();
      master.gain.value = 0.55;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 5400;
      lowpass.Q.value = 0.6;

      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.27;

      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.24;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.26;

      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2800;

      // 干声通路
      lowpass.connect(master);
      // 湿声回响通路
      lowpass.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(master);

      master.connect(this.ctx.destination);

      this.inputNode = lowpass;
      this.masterGain = master;
      this.delayNode = delay;
      return this.ctx;
    }

    playMusicBoxNote(midi, startTime, durationSec, isBass = false) {
      if (!this.ctx || !this.inputNode || midi == null) return;

      // 抬高一个八度让八音盒听起来更晶莹空灵
      const freq = midiToFreq(isBass ? midi : midi + 12);
      const decay = isBass ? Math.max(1.4, durationSec * 1.4) : Math.max(1.35, durationSec * 1.6);

      // 主音：纯净正弦波
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = isBass ? 'triangle' : 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      const peak = isBass ? 0.11 : 0.22;
      gain1.gain.setValueAtTime(0.0001, startTime);
      gain1.gain.linearRampToValueAtTime(peak, startTime + (isBass ? 0.02 : 0.005));
      gain1.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

      osc1.connect(gain1);
      gain1.connect(this.inputNode);
      osc1.start(startTime);
      osc1.stop(startTime + decay + 0.05);

      // 八音盒清脆金属拨片泛音
      if (!isBass) {
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(freq * 2, startTime);
        gain2.gain.setValueAtTime(0.0001, startTime);
        gain2.gain.linearRampToValueAtTime(0.045, startTime + 0.004);
        gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.48);
        osc2.connect(gain2);
        gain2.connect(this.inputNode);
        osc2.start(startTime);
        osc2.stop(startTime + 0.52);

        const osc3 = this.ctx.createOscillator();
        const gain3 = this.ctx.createGain();
        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(freq * 3.005, startTime);
        gain3.gain.setValueAtTime(0.0001, startTime);
        gain3.gain.linearRampToValueAtTime(0.016, startTime + 0.003);
        gain3.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);
        osc3.connect(gain3);
        gain3.connect(this.inputNode);
        osc3.start(startTime);
        osc3.stop(startTime + 0.22);
      }
    }

    schedule() {
      if (!this.isPlaying || !this.ctx) return;

      const lookAhead = 0.18;
      while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
        const song = SONGS[this.songIndex];
        const [melody, beats, bass] = song.notes[this.noteIndex];
        const beatSec = 60 / song.bpm;
        const durSec = beats * beatSec;

        if (melody != null) {
          this.playMusicBoxNote(melody, this.nextNoteTime, durSec, false);
          // 同步通知圣诞树星光脉动
          const delayMs = Math.max(0, (this.nextNoteTime - this.ctx.currentTime) * 1000);
          setTimeout(() => {
            if (this.isPlaying) {
              this.onNote(bass != null ? 0.85 : 0.48);
            }
          }, delayMs);
        }
        if (bass != null) {
          this.playMusicBoxNote(bass, this.nextNoteTime, durSec * 1.5, true);
        }

        this.nextNoteTime += durSec;
        this.noteIndex += 1;
        if (this.noteIndex >= song.notes.length) {
          this.noteIndex = 0;
          this.songIndex = (this.songIndex + 1) % SONGS.length;
          this.onStateChange(this.getState());
        }
      }
    }

    async start() {
      const ctx = this.ensureContext();
      if (!ctx) return false;

      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return false;
        }
      }

      if (this.isPlaying) return true;
      this.isPlaying = true;
      this.nextNoteTime = ctx.currentTime + 0.06;
      this.schedule();
      this.timerId = setInterval(() => this.schedule(), 60);
      this.onStateChange(this.getState());
      return true;
    }

    stop() {
      this.isPlaying = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.onStateChange(this.getState());
    }

    async toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return this.start();
    }

    /** 发送祝福时播放轻柔星光和弦提示音（仅在音频已解锁时播放，不打扰静音用户） */
    playWishChime() {
      if (!this.isPlaying || !this.ctx) return;
      const now = this.ctx.currentTime + 0.02;
      [72, 76, 79, 84].forEach((midi, idx) => {
        this.playMusicBoxNote(midi, now + idx * 0.085, 0.9, false);
      });
    }

    getState() {
      return {
        isPlaying: this.isPlaying,
        songName: SONGS[this.songIndex].name
      };
    }
  }

  global.ChristmasMusicBox = ChristmasMusicBox;
})(window);
