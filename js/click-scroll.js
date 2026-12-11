$(document).ready(function () {
    var hasInteracted = false; // 用于跟踪用户是否已经与页面交互

    // 首次点击页面任何地方触发音乐播放
    $(document).one('click', function () {
        if (!hasInteracted) {
            startMusic();
            hasInteracted = true;
        }
    });

    // 首次滚动页面触发音乐播放
    $(window).one('scroll', function () {
        if (!hasInteracted) {
            startMusic();
            hasInteracted = true;
        }
    });
});

// 音乐播放控制
function startMusic() {
    var music = document.getElementById("bg-music");
    if (music.paused) {
        music.play().catch(function () {
            console.log("自动播放被阻止，显示播放按钮提示");
        });
    }
}

document.addEventListener("DOMContentLoaded", function () {
    var music = document.getElementById("bg-music");
    var control = document.getElementById("audio-control");
    var nextSongBtn = document.getElementById("next-song");
    var prevSongBtn = document.getElementById("prev-song");

    // 移除自动播放属性
    music.autoplay = false;
    music.loop = true; // 设置音乐循环播放

    // 初始音量设置
    music.volume = 0;
    setTimeout(function () {
        music.volume = 0.3; // 设置初始音量
    }, 500); // 1秒后音量增加到40%

    // 音乐播放/暂停切换
    control.addEventListener("click", function () {
        if (music.paused) {
            music.play();
            control.classList.remove("mute");
            control.setAttribute("data-hover-text", "关闭背景音乐");
        } else {
            music.pause();
            control.classList.add("mute");
            control.setAttribute("data-hover-text", "开启背景音乐");
        }
    });

// 音乐下一首切换
    nextSongBtn.addEventListener("click", function () {
        var sources = music.getElementsByTagName("source");
        var currentSourceIndex = Array.from(sources).findIndex(source => source.src === music.currentSrc);
        var nextIndex = (currentSourceIndex + 1) % sources.length;
        music.src = sources[nextIndex].src;
        music.load();
        music.play();
    });

// 音乐上一首切换
    prevSongBtn.addEventListener("click", function () {
        var sources = music.getElementsByTagName("source");
        var currentSourceIndex = Array.from(sources).findIndex(source => source.src === music.currentSrc);
        var prevIndex = (currentSourceIndex - 1 + sources.length) % sources.length;
        music.src = sources[prevIndex].src;
        music.load();
        music.play();
    });

    // 监听音乐播放错误
    music.addEventListener('error', function (e) {
        console.error('Media error:', e);
        // 错误处理逻辑
    });
});


document.getElementById("bg-music").addEventListener('play', () => {
    document.querySelector("#music-status").src = "./images/music_pause.png";
});
document.getElementById("bg-music").addEventListener('pause', () => {
    document.querySelector("#music-status").src = "./images/music_play.png";
});
console.log("[MusicBtn] Init\nPowered by MZCompute GmbH [wang@mingze.de]")