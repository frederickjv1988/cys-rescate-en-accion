function drawBackground(lvl) {
    if (lvl.mode === 'helicopter') {
        const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
        sky.addColorStop(0, '#111827'); sky.addColorStop(0.55, '#1e3a5f'); sky.addColorStop(1, '#64748b');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(680, 72, 22, 0, Math.PI * 2); ctx.fill();
        const drift = (helicopterState.progress * 1.4) % 1200;
        for (let i = 0; i < 10; i++) {
            const x = ((i * 150 - drift) % 1200 + 1200) % 1200 - 120;
            const height = 80 + (i % 4) * 35;
            ctx.fillStyle = i % 2 ? '#334155' : '#475569';
            ctx.fillRect(x, 420 - height, 76, height);
            ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
            for (let row = 0; row < 3; row++) {
                ctx.fillRect(x + 12, 432 - height + row * 22, 6, 8);
                ctx.fillRect(x + 34, 432 - height + row * 22, 6, 8);
                ctx.fillRect(x + 56, 432 - height + row * 22, 6, 8);
            }
        }
        for (let i = 0; i < 4; i++) {
            const x = ((i * 240 - drift * 0.45) % 1050 + 1050) % 1050 - 100;
            const y = 110 + (i % 2) * 86;
            ctx.fillStyle = 'rgba(226, 232, 240, 0.38)';
            ctx.fillRect(x, y, 80, 10); ctx.fillRect(x + 18, y - 9, 44, 10);
        }
        return;
    }
    if (lvl.mode === 'space') {
        ctx.fillStyle = '#070614';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Estrellas moviéndose hacia abajo (sensación de vuelo espacial)
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 45; i++) {
            const sx = (i * 97) % 800;
            const sy = (i * 53 + frameCount * (2 + (i % 3))) % 460;
            ctx.fillRect(sx, sy, (i % 2) + 1, (i % 2) + 1);
        }
        return;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (lvl.mode === 'drive') { grad.addColorStop(0, '#60a5fa'); grad.addColorStop(1, '#fbbf24'); }
    else if (lvl.theme === 'forest') { grad.addColorStop(0, '#102a43'); grad.addColorStop(0.58, '#2d6a4f'); grad.addColorStop(1, '#74c69d'); }
    else if (lvl.theme === 'street') { grad.addColorStop(0, '#0b132b'); grad.addColorStop(0.65, '#283d5b'); grad.addColorStop(1, '#515a6e'); }
    else if (lvl.theme === 'tunnel') { grad.addColorStop(0, '#101827'); grad.addColorStop(0.65, '#273449'); grad.addColorStop(1, '#64748b'); }
    else if (lvl.theme === 'water') { grad.addColorStop(0, '#061a40'); grad.addColorStop(0.62, '#075985'); grad.addColorStop(1, '#0e7490'); }
    else if (lvl.theme === 'reactor') { grad.addColorStop(0, '#10102c'); grad.addColorStop(0.55, '#26365f'); grad.addColorStop(1, '#0f766e'); }
    else if (lvl.theme === 'wind') { grad.addColorStop(0, '#273469'); grad.addColorStop(0.55, '#5b7cba'); grad.addColorStop(1, '#f0ab67'); }
    else if (lvl.theme === 'hangar') { grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.7, '#334155'); grad.addColorStop(1, '#64748b'); }
    else if (lvl.theme === 'maze') { grad.addColorStop(0, '#111936'); grad.addColorStop(0.62, '#34456b'); grad.addColorStop(1, '#9c6b5b'); }
    else if (lvl.theme === 'safehouse') { grad.addColorStop(0, '#172554'); grad.addColorStop(0.55, '#386a83'); grad.addColorStop(1, '#d08b67'); }
    else { grad.addColorStop(0, '#0f0c29'); grad.addColorStop(1, '#302b63'); }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (lvl.mode === 'drive') {
        ctx.fillStyle = '#93c5fd'; ctx.fillRect(0, 118, 800, 150);
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(690, 145, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dbeafe';
        for (let i = 0; i < 4; i++) {
            const x = ((i * 260 - vehicleProgress * 0.12) % 1050 + 1050) % 1050 - 120;
            ctx.fillRect(x, 140 + (i % 2) * 18, 60, 8); ctx.fillRect(x + 14, 132 + (i % 2) * 18, 35, 8);
        }
        ctx.fillStyle = '#647d54'; ctx.fillRect(0, 188, 800, 82);
        for (let i = 0; i < 9; i++) {
            const x = ((i * 150 - vehicleProgress * 0.18) % 1200 + 1200) % 1200 - 160;
            const h = 38 + (i % 3) * 12;
            ctx.fillStyle = '#42634c'; ctx.fillRect(x + 17, 223 - h, 9, h);
            ctx.fillStyle = i % 2 ? '#2f6b4f' : '#397754';
            ctx.fillRect(x + 2, 190 - h, 40, 25); ctx.fillRect(x + 8, 176 - h, 28, 18);
            ctx.fillStyle = '#5c8f61'; ctx.fillRect(x + 7, 192 - h, 12, 4);
        }
        const bridgeX = ((1280 - vehicleProgress * 0.3) % 1700 + 1700) % 1700 - 450;
        if (bridgeX > -420 && bridgeX < 800) {
            ctx.fillStyle = '#64748b'; ctx.fillRect(bridgeX, 192, 430, 12);
            ctx.fillStyle = '#475569'; ctx.fillRect(bridgeX + 24, 204, 18, 64); ctx.fillRect(bridgeX + 388, 204, 18, 64);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(bridgeX + 46, 184, 338, 5);
        }
        const poles = [];
        for (let i = 0; i < 5; i++) poles.push(((i * 280 - vehicleProgress * 0.48) % 1400 + 1400) % 1400 - 180);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        for (let i = 0; i < poles.length - 1; i++) {
            ctx.beginPath(); ctx.moveTo(poles[i] + 8, 144); ctx.quadraticCurveTo((poles[i] + poles[i + 1]) / 2, 158, poles[i + 1] + 8, 144); ctx.stroke();
        }
        for (const x of poles) {
            ctx.fillStyle = '#6b4f3a'; ctx.fillRect(x + 5, 145, 7, 124);
            ctx.fillStyle = '#8b6a4f'; ctx.fillRect(x - 3, 151, 24, 4);
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(x + 1, 150, 3, 3); ctx.fillRect(x + 17, 150, 3, 3);
        }
        ctx.fillStyle = '#343a40'; ctx.fillRect(0, 270, 800, 190);
        ctx.fillStyle = '#f8fafc';
        for (let i = 0; i < 9; i++) {
            const x = ((i * 130 - vehicleProgress * 5) % 1040 + 1040) % 1040 - 120;
            ctx.fillRect(x, 355, 72, 8);
        }
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(0, 268, 800, 5);
        return;
    }

    if (lvl.theme === 'forest') {
        ctx.fillStyle = 'rgba(20, 72, 65, 0.62)';
        ctx.beginPath(); ctx.moveTo(0, 330);
        for (let x = 0; x <= 800; x += 100) ctx.lineTo(x, 265 + Math.sin(x * 0.017) * 22);
        ctx.lineTo(800, 460); ctx.lineTo(0, 460); ctx.fill();
        ctx.fillStyle = 'rgba(52, 120, 83, 0.64)';
        ctx.beginPath(); ctx.moveTo(0, 370);
        for (let x = 0; x <= 800; x += 80) ctx.lineTo(x, 315 + Math.sin(x * 0.021 + 2) * 18);
        ctx.lineTo(800, 460); ctx.lineTo(0, 460); ctx.fill();
        const drift = (cameraX * 0.12) % 180;
        for (let i = 0; i < 7; i++) {
            const x = i * 150 - drift;
            ctx.fillStyle = 'rgba(13, 69, 51, 0.5)';
            ctx.fillRect(x + 25, 238, 8, 118);
            ctx.fillRect(x + 5, 245, 48, 36); ctx.fillRect(x + 12, 226, 34, 30);
        }
        ctx.fillStyle = 'rgba(226, 250, 231, 0.22)';
        for (let i = 0; i < 3; i++) {
            const x = ((i * 310 - cameraX * 0.08) % 1050 + 1050) % 1050 - 100;
            ctx.fillRect(x, 115 + i % 2 * 26, 52, 7); ctx.fillRect(x + 12, 108 + i % 2 * 26, 28, 8);
        }
    } else if (lvl.theme === 'street') {
        const offset = (cameraX * 0.22) % 280;
        for (let i = 0; i < 12; i++) {
            const bx = i * 260 - offset;
            const bh = 140 + (i % 3) * 45;
            ctx.fillStyle = i % 2 ? '#202b45' : '#263452'; ctx.fillRect(bx, 410 - bh, 140, bh);
            ctx.fillStyle = 'rgba(125, 211, 252, 0.12)'; ctx.fillRect(bx + 8, 410 - bh, 5, bh);
            ctx.fillStyle = '#fca311';
            for (let wy = 425 - bh; wy < 380; wy += 28) {
                ctx.fillRect(bx + 20, wy, 14, 14); ctx.fillRect(bx + 60, wy, 14, 14); ctx.fillRect(bx + 100, wy, 14, 14);
            }
        }
    } else if (lvl.theme === 'tunnel') {
        const offset = (cameraX * 0.18) % 320;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 88, 800, 12);
        ctx.fillRect(0, 405, 800, 55);
        for (let i = 0; i < 5; i++) {
            const x = i * 320 - offset;
            ctx.fillStyle = '#334155'; ctx.fillRect(x, 115, 18, 290); ctx.fillRect(x + 238, 115, 18, 290);
            ctx.fillStyle = '#475569'; ctx.fillRect(x + 10, 128, 7, 238); ctx.fillRect(x + 239, 128, 7, 238);
            ctx.fillStyle = i % 2 ? '#fbbf24' : '#67e8f9';
            ctx.fillRect(x + 42, 102, 48, 5); ctx.fillRect(x + 160, 102, 48, 5);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.13)'; ctx.fillRect(x + 28, 180, 190, 2);
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        for (let i = 0; i < 8; i++) {
            const x = ((i * 137 - cameraX * 0.3) % 920 + 920) % 920 - 60;
            ctx.fillRect(x, 300 + i % 2 * 46, 30, 5);
        }
    } else if (lvl.theme === 'water') {
        ctx.fillStyle = 'rgba(2, 30, 48, 0.32)';
        const pipeOffset = (cameraX * 0.16) % 520;
        for (let i = 0; i < 4; i++) {
            const x = i * 260 - pipeOffset - 40;
            ctx.fillRect(x, 135 + (i % 2) * 34, 190, 9);
            ctx.fillRect(x + 150, 135 + (i % 2) * 34, 10, 70);
            ctx.fillStyle = 'rgba(34, 211, 238, 0.24)';
            ctx.fillRect(x + 24, 130 + (i % 2) * 34, 5, 19);
            ctx.fillStyle = 'rgba(2, 30, 48, 0.32)';
        }
        ctx.fillStyle = '#082f49'; ctx.fillRect(0, lvl.waterY || 280, 800, 460);
        for (let i = 0; i < 20; i++) {
            const x = ((i * 83 - cameraX * 0.32 + frameCount * (i % 2 ? 0.25 : -0.18)) % 920 + 920) % 920 - 60;
            const y = 55 + (i * 67) % 360;
            ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
            ctx.fillRect(x, y, 3, 10 + (i % 3) * 3);
            ctx.fillRect(x - 4, y + 9, 11, 2);
        }
        ctx.fillStyle = 'rgba(103, 232, 249, 0.6)';
        for (let i = 0; i < 18; i++) ctx.fillRect(i * 52 - (cameraX * 0.15 % 52), (lvl.waterY || 280) - 3 + Math.sin(frameCount * 0.07 + i) * 2, 34, 3);
    } else if (lvl.theme === 'reactor') {
        const shift = (cameraY * 0.18) % 180;
        ctx.fillStyle = '#172554';
        for (let i = 0; i < 8; i++) {
            const y = ((i * 180 + shift) % 700 + 700) % 700 - 120;
            ctx.fillRect(52, y, 16, 110);
            ctx.fillRect(732, y, 16, 110);
            ctx.fillStyle = '#22d3ee'; ctx.fillRect(54, y + 18, 12, 4); ctx.fillRect(734, y + 18, 12, 4);
            ctx.fillStyle = '#172554';
        }
        ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
        ctx.fillRect(90, 0, 4, 460); ctx.fillRect(706, 0, 4, 460);
    } else if (lvl.theme === 'wind') {
        const offset = (cameraX * 0.16 + frameCount * 0.25) % 1000;
        for (let i = 0; i < 7; i++) {
            const x = ((i * 190 - offset) % 1000 + 1000) % 1000 - 120;
            const y = 55 + (i % 3) * 48;
            ctx.fillStyle = 'rgba(226, 232, 240, 0.2)';
            ctx.fillRect(x, y, 92, 12); ctx.fillRect(x + 18, y - 10, 52, 12);
            ctx.fillRect(x + 34, y + 9, 46, 8);
        }
        ctx.fillStyle = '#3730a3'; ctx.fillRect(20, 260, 20, 200); ctx.fillRect(760, 210, 18, 250);
        ctx.fillStyle = '#a5b4fc'; ctx.fillRect(22, 275, 16, 5); ctx.fillRect(762, 226, 14, 5);
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        for (let i = 0; i < 8; i++) {
            const mx = ((i * 350 - cameraX * 0.2) % 2400 + 2400) % 2400;
            ctx.beginPath(); ctx.moveTo(mx - 100, 460); ctx.lineTo(mx + 120, 140); ctx.lineTo(mx + 340, 460); ctx.fill();
        }
        ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
        for (let i = 0; i < 12; i++) {
            const x = ((i * 94 - cameraX * 0.42) % 1000 + 1000) % 1000 - 80;
            ctx.fillRect(x, 315 + (i % 3) * 25, 45, 125);
        }
    }
}

function drawScenery(lvl) {
    const style = lvl.weather?.scenery;
    if (!style || lvl.mode === 'drive' || lvl.mode === 'helicopter' || lvl.mode === 'space') return;
    const drift = (cameraX * 0.18) % 1200;
    ctx.save();
    if (style === 'canyon') {
        for (let i = 0; i < 5; i++) {
            const x = i * 230 - drift;
            ctx.fillStyle = i % 2 ? '#7c3f28' : '#9a5032';
            ctx.beginPath(); ctx.moveTo(x - 70, 355); ctx.lineTo(x + 24, 178 + i % 2 * 34);
            ctx.lineTo(x + 110, 355); ctx.fill();
            ctx.fillStyle = '#c77b49'; ctx.fillRect(x + 8, 205 + i % 2 * 34, 32, 4);
        }
        for (let i = 0; i < 3; i++) {
            const x = ((i * 320 - drift) % 1200 + 1200) % 1200;
            ctx.fillStyle = '#315b3c'; ctx.fillRect(x, 286, 8, 38);
            ctx.fillRect(x - 7, 296, 22, 6); ctx.fillRect(x - 5, 283, 18, 5);
        }
    } else if (style === 'market') {
        for (let i = 0; i < 6; i++) {
            const x = i * 190 - drift;
            ctx.fillStyle = '#334155'; ctx.fillRect(x, 230, 112, 130);
            ctx.fillStyle = i % 2 ? '#fb7185' : '#38bdf8';
            ctx.fillRect(x - 8, 226, 128, 12);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(x + 18, 255, 7, 12); ctx.fillRect(x + 55, 255, 7, 12); ctx.fillRect(x + 88, 255, 7, 12);
            ctx.fillStyle = '#f97316'; ctx.fillRect(x + 49, 205, 4, 21);
        }
    } else if (style === 'foundry' || style === 'truckyard') {
        for (let i = 0; i < 5; i++) {
            const x = i * 245 - drift;
            ctx.fillStyle = style === 'foundry' ? '#334155' : '#475569';
            ctx.fillRect(x + 24, 208, 122, 152);
            ctx.fillStyle = style === 'foundry' ? '#f97316' : '#ef4444';
            ctx.fillRect(x + 31, 218, 108, 8);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 38, 242, 18, 98); ctx.fillRect(x + 80, 242, 18, 98);
            if (style === 'foundry') {
                ctx.fillStyle = '#64748b'; ctx.fillRect(x + 117, 145, 22, 63);
                ctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
                ctx.beginPath(); ctx.arc(x + 130, 130, 18 + i % 2 * 7, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 30, 190, 132, 8);
                ctx.fillRect(x + 38, 180, 8, 22); ctx.fillRect(x + 148, 180, 8, 22);
            }
        }
    } else if (style === 'substation' || style === 'floodgate') {
        for (let i = 0; i < 4; i++) {
            const x = i * 270 - drift;
            ctx.fillStyle = '#334155'; ctx.fillRect(x + 25, 190, 14, 170);
            ctx.fillRect(x + 112, 190, 14, 170);
            ctx.fillStyle = style === 'floodgate' ? '#0e7490' : '#64748b';
            ctx.fillRect(x + 38, 213, 74, 103);
            ctx.fillStyle = '#67e8f9'; ctx.fillRect(x + 49, 231, 52, 4);
            ctx.fillRect(x + 49, 254, 52, 4); ctx.fillRect(x + 49, 277, 52, 4);
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(x + 22, 188); ctx.lineTo(x + 69, 150); ctx.lineTo(x + 130, 188); ctx.stroke();
        }
    } else if (style === 'rooftops' || style === 'skybridges' || style === 'tower') {
        for (let i = 0; i < 7; i++) {
            const x = i * 180 - drift;
            const height = 120 + (i % 3) * 36;
            ctx.fillStyle = i % 2 ? '#26354f' : '#1e293b';
            ctx.fillRect(x, 360 - height, 112, height);
            ctx.fillStyle = '#fbbf24';
            for (let row = 0; row < 3; row++) {
                ctx.fillRect(x + 15, 250 + row * 24 - (height - 120) / 2, 7, 10);
                ctx.fillRect(x + 42, 250 + row * 24 - (height - 120) / 2, 7, 10);
                ctx.fillRect(x + 72, 250 + row * 24 - (height - 120) / 2, 7, 10);
            }
            if (style === 'tower' || (style === 'skybridges' && i % 2 === 0)) {
                ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 54, 152, 5, 58);
                ctx.fillRect(x + 34, 164, 45, 4);
                ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 54, 146, 6, 6);
            }
        }
        if (style === 'skybridges') {
            ctx.strokeStyle = 'rgba(203, 213, 225, 0.75)'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(20, 198); ctx.lineTo(780, 198); ctx.stroke();
            for (let x = 70; x < 780; x += 95) {
                ctx.fillStyle = '#64748b'; ctx.fillRect(x, 198, 5, 58);
            }
        }
    } else if (style === 'hangar') {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 130, 800, 12);
        for (let i = 0; i < 6; i++) {
            const x = i * 154 - (cameraX * 0.12) % 154;
            ctx.fillStyle = '#475569'; ctx.fillRect(x + 18, 140, 9, 216);
            ctx.fillRect(x + 18, 140, 130, 7);
            ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 40, 154, 28, 4); ctx.fillRect(x + 100, 154, 28, 4);
            ctx.fillStyle = 'rgba(103, 232, 249, 0.18)'; ctx.fillRect(x + 34, 170, 3, 150);
        }
    } else if (style === 'safehouse') {
        ctx.fillStyle = '#253754';
        for (let i = 0; i < 5; i++) {
            const x = i * 205 - drift;
            ctx.fillRect(x + 12, 185, 164, 205);
            ctx.fillStyle = '#647b91'; ctx.fillRect(x + 4, 176, 180, 12);
            ctx.fillStyle = '#9ce7e8'; ctx.fillRect(x + 34, 220, 52, 48);
            ctx.fillStyle = '#203b57'; ctx.fillRect(x + 38, 224, 44, 40);
            ctx.fillStyle = '#f5c46b'; ctx.fillRect(x + 118, 218, 9, 112);
            ctx.fillStyle = '#253754';
        }
        const beacon = 0.5 + Math.sin(frameCount * 0.08) * 0.25;
        ctx.globalAlpha = beacon;
        ctx.fillStyle = '#fda4af'; ctx.fillRect(692, 102, 8, 8);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(696, 102, 24 + Math.sin(frameCount * 0.035) * 3, Math.PI, 0); ctx.stroke();
    } else if (style === 'maze') {
        for (let i = 0; i < 7; i++) {
            const x = i * 150 - drift;
            const offset = (i % 2) * 55;
            ctx.fillStyle = i % 2 ? '#202d4d' : '#29385e';
            ctx.fillRect(x + 18, 190 + offset, 74, 190 - offset);
            ctx.fillStyle = '#53698c'; ctx.fillRect(x + 12, 184 + offset, 86, 8);
            ctx.fillStyle = 'rgba(103, 232, 249, 0.18)';
            ctx.fillRect(x + 34, 224 + offset, 4, 68 - offset / 2);
            ctx.fillRect(x + 63, 224 + offset, 4, 68 - offset / 2);
            if (i % 2 === 0) {
                ctx.fillStyle = '#facc15'; ctx.fillRect(x + 45, 205 + offset, 12, 4);
                ctx.fillRect(x + 49, 201 + offset, 4, 12);
            }
        }
    } else if (style === 'tunnel') {
        for (let i = 0; i < 6; i++) {
            const x = i * 170 - drift;
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 9;
            ctx.beginPath(); ctx.arc(x + 65, 305, 70, Math.PI, 0); ctx.stroke();
            ctx.fillStyle = '#facc15'; ctx.fillRect(x + 42, 221, 12, 4); ctx.fillRect(x + 84, 221, 12, 4);
        }
    } else if (style === 'reactor') {
        for (let i = 0; i < 7; i++) {
            const x = i * 150 - drift;
            ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 24, 116, 22, 242);
            ctx.fillStyle = i % 2 ? '#22d3ee' : '#a78bfa';
            ctx.fillRect(x + 29, 150 + (i % 3) * 26, 12, 5);
            ctx.fillRect(x + 18, 340, 42, 8);
        }
    }
    ctx.restore();
}

function drawAtmosphere(lvl) {
    const weather = lvl.weather || {};
    if (weather.time === 'night' || weather.time === 'storm') {
        ctx.fillStyle = 'rgba(8, 15, 42, 0.13)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (weather.time === 'sunset') {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.08)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (weather.time === 'dawn') {
        ctx.fillStyle = 'rgba(253, 186, 116, 0.07)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (weather.rain) {
        ctx.save(); ctx.strokeStyle = 'rgba(219, 234, 254, 0.48)'; ctx.lineWidth = 1;
        for (let i = 0; i < 34; i++) {
            const x = (i * 29 + frameCount * 3) % 840 - 20;
            const y = (i * 67 + frameCount * 6) % 500 - 20;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 13); ctx.stroke();
        }
        ctx.restore();
    }
    if (weather.lightning && frameCount % 420 < 4) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.16)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(630, 0); ctx.lineTo(590, 86); ctx.lineTo(622, 82);
        ctx.lineTo(560, 172); ctx.lineTo(585, 100); ctx.lineTo(556, 108); ctx.stroke();
    }
}

function drawTreesAndProps(lvl) {
    if (!lvl.trees || lvl.theme === 'water' || lvl.theme === 'tunnel') return;
    for (const tx of lvl.trees) {
        const plat = lvl.platforms.find(p => tx >= p.x && tx <= p.x + p.w);
        if (!plat) continue;
        const baseY = plat.y;

        if (lvl.theme === 'street') {
            ctx.fillStyle = '#495057'; ctx.fillRect(tx, baseY - 68, 5, 68);
            ctx.fillStyle = '#fee440'; ctx.fillRect(tx - 6, baseY - 76, 17, 10);
        } else if (lvl.theme === 'swamp') {
            ctx.fillStyle = '#3d2c2e'; ctx.fillRect(tx, baseY - 65, 12, 65);
            ctx.fillStyle = '#1b4332'; ctx.beginPath(); ctx.arc(tx + 6, baseY - 72, 28, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = '#6f4518'; ctx.fillRect(tx, baseY - 60, 12, 60);
            ctx.fillStyle = '#2d6a4f'; ctx.beginPath(); ctx.arc(tx + 6, baseY - 68, 26, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#52b788'; ctx.beginPath(); ctx.arc(tx - 6, baseY - 60, 18, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(tx + 18, baseY - 60, 18, 0, Math.PI * 2); ctx.fill();
        }
    }
}

function drawLargeAnimals(en) {
    const x = Math.round(en.x), y = Math.round(en.y);
    const step = Math.sin(frameCount * 0.2) * 3;
    if (en.type === 'bear') {
        // Oso Pardo Grande
        ctx.fillStyle = '#6f4518';
        ctx.fillRect(x, y + 8, 48, 26); // Cuerpo
        ctx.fillRect(en.vx > 0 ? x + 32 : x - 4, y, 20, 18); // Cabeza
        ctx.fillStyle = '#a47148';
        ctx.fillRect(en.vx > 0 ? x + 44 : x - 6, y + 7, 8, 8); // Hocico
        ctx.fillStyle = '#583101';
        ctx.fillRect(x + 6, y + 34 + step, 10, 8 - step);
        ctx.fillRect(x + 32, y + 34 - step, 10, 8 + step);
    } else if (en.type === 'croc') {
        // Cocodrilo Verde Largo
        const jaw = Math.abs(Math.sin(frameCount * 0.15)) * 5;
        ctx.fillStyle = '#2b9348';
        ctx.fillRect(x + 10, y + 8, 36, 12); // Cuerpo
        ctx.fillRect(en.vx > 0 ? x + 42 : x, y + 6 - jaw, 14, 6); // Mandíbula sup
        ctx.fillRect(en.vx > 0 ? x + 42 : x, y + 14, 14, 5); // Mandíbula inf
        ctx.fillStyle = '#fee440';
        ctx.fillRect(en.vx > 0 ? x + 40 : x + 12, y + 3, 4, 4); // Ojo
    } else if (en.type === 'octopus') {
        // Pulpo Gigante Flotante
        const wave = Math.sin(frameCount * 0.25) * 4;
        ctx.fillStyle = '#b5179e';
        ctx.beginPath(); ctx.arc(x + 20, y + 16, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(x + 12, y + 12, 5, 5); ctx.fillRect(x + 23, y + 12, 5, 5);
        // Tentáculos animados
        ctx.fillStyle = '#7209b7';
        for (let t = 0; t < 4; t++) {
            ctx.fillRect(x + 6 + t * 8, y + 30 + (t % 2 === 0 ? wave : -wave), 5, 12);
        }
    }
}

function drawWildlifeEnemy(en) {
    const x = Math.round(en.x), y = Math.round(en.y);
    const faceRight = en.vx >= 0;
    const headX = faceRight ? x + en.w - 18 : x + 3;
    const gait = Math.sin(frameCount * (en.type === 'rat' ? 0.34 : 0.22) + x) * 2;
    const tailWave = Math.sin(frameCount * 0.25 + x) * 4;
    if (en.type === 'rat') {
        ctx.strokeStyle = '#d9a8a4'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(faceRight ? x + 4 : x + 22, y + 18);
        ctx.quadraticCurveTo(faceRight ? x - 5 : x + 30, y + 13 + tailWave, faceRight ? x - 8 : x + 34, y + 19);
        ctx.stroke();
        ctx.fillStyle = '#5b6475'; ctx.fillRect(x + 4, y + 10 + gait, 18, 12);
        ctx.fillStyle = '#8491a4'; ctx.fillRect(headX, y + 6 + gait, 15, 13);
        ctx.fillStyle = '#c99aa0'; ctx.fillRect(headX + 2, y + 2 + gait, 5, 6);
        ctx.fillRect(headX + 9, y + 3 + gait, 5, 5);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(headX + (faceRight ? 10 : 3), y + 9 + gait, 3, 3);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(headX + (faceRight ? 12 : 4), y + 10 + gait, 1, 1);
        ctx.fillStyle = '#e9a8a8'; ctx.fillRect(headX + (faceRight ? 14 : 0), y + 13 + gait, 3, 3);
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 6, y + 20 + gait, 5, 5); ctx.fillRect(x + 17, y + 20 - gait, 5, 5);
    } else if (en.type === 'wolf') {
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(faceRight ? x + 7 : x + 30, y + 18);
        ctx.lineTo(faceRight ? x - 2 : x + 40, y + 12 + tailWave); ctx.stroke();
        ctx.fillStyle = '#475569'; ctx.fillRect(x + 4, y + 12 + gait, en.w - 10, 18);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(headX, y + 6 + gait, 17, 18);
        ctx.fillStyle = '#64748b'; ctx.fillRect(headX + 2, y + 1 + gait, 5, 9);
        ctx.fillRect(headX + 11, y + 2 + gait, 5, 8);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(headX + (faceRight ? 10 : 4), y + 11 + gait, 4, 4);
        ctx.fillStyle = '#facc15'; ctx.fillRect(headX + (faceRight ? 12 : 5), y + 12 + gait, 2, 2);
        ctx.fillStyle = '#263244'; ctx.fillRect(headX + (faceRight ? 14 : 0), y + 17 + gait, 5, 4);
        ctx.fillStyle = '#334155';
        ctx.fillRect(x + 8, y + 27 + gait, 6, 9); ctx.fillRect(x + 25, y + 27 - gait, 6, 9);
    } else {
        ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(faceRight ? x + 7 : x + 36, y + 19);
        ctx.quadraticCurveTo(faceRight ? x - 3 : x + 47, y + 12 + tailWave, faceRight ? x - 5 : x + 49, y + 19);
        ctx.stroke();
        ctx.fillStyle = '#d97706'; ctx.fillRect(x + 3, y + 10 + gait, 35, 18);
        ctx.fillStyle = '#fb923c'; ctx.fillRect(headX, y + 5 + gait, 18, 20);
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(headX + 2, y + 1 + gait, 5, 8);
        ctx.fillRect(headX + 12, y + 1 + gait, 5, 8);
        ctx.fillRect(x + 8, y + 13 + gait, 4, 14); ctx.fillRect(x + 19, y + 12 + gait, 4, 15);
        ctx.fillRect(x + 30, y + 13 + gait, 4, 14);
        ctx.fillStyle = '#fff7ed'; ctx.fillRect(headX + (faceRight ? 12 : 4), y + 11 + gait, 4, 4);
        ctx.fillStyle = '#1f2937'; ctx.fillRect(headX + (faceRight ? 14 : 5), y + 12 + gait, 2, 2);
        ctx.fillStyle = '#451a03'; ctx.fillRect(x + 8, y + 25 + gait, 7, 11); ctx.fillRect(x + 28, y + 25 - gait, 7, 11);
    }
}

function drawBird(bird) {
    const x = Math.round(bird.x), y = Math.round(bird.y);
    const flap = Math.sin(frameCount * 0.32 + bird.phase) > 0 ? -5 : 3;
    const direction = bird.vx >= 0 ? 1 : -1;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 5, y + 8, 18, 8);
    ctx.fillStyle = '#475569'; ctx.fillRect(x + (direction > 0 ? 19 : 1), y + 4, 8, 9);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + (direction > 0 ? 22 : 4), y + 6, 3, 3);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(x + (direction > 0 ? 26 : -3), y + 8, 5, 3);
    ctx.fillStyle = '#334155'; ctx.fillRect(x + 8, y + 2 + flap, 6, 11); ctx.fillRect(x + 14, y + 2 - flap, 6, 11);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 9, y + 3 + flap, 3, 5); ctx.fillRect(x + 15, y + 3 - flap, 3, 5);
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(x + 7, y + 12, 10, 2);
}

function drawSignalConsole(station) {
    const x = Math.round(station.x), y = Math.round(station.y);
    const near = getActivePlayers().some(p =>
        Math.hypot(p.x + p.w / 2 - x, p.y + p.h / 2 - y) < 110
    );
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 16, y - 30, 32, 30);
    ctx.fillStyle = station.completed ? '#34d399' : '#0e7490';
    ctx.fillRect(x - 12, y - 26, 24, 14);
    ctx.fillStyle = '#cffafe'; ctx.fillRect(x - 9, y - 23, 18, 3);
    ctx.fillStyle = station.type === 'wordsearch' ? '#fde68a' : '#67e8f9';
    ctx.fillRect(x - 6, y - 17, 3, 3); ctx.fillRect(x - 1, y - 17, 3, 3); ctx.fillRect(x + 4, y - 17, 3, 3);
    ctx.fillStyle = station.completed ? '#86efac' : '#facc15';
    ctx.fillRect(x - 6, y - 8, 4, 3); ctx.fillRect(x + 2, y - 8, 4, 3);
    ctx.fillStyle = '#64748b'; ctx.fillRect(x - 20, y, 40, 5);
    if (near && !station.completed) {
        ctx.fillStyle = '#f8fafc'; ctx.font = '12px monospace';
        ctx.fillText(station.type === 'wordsearch' ? 'SOPA · ENTER' : 'ENTER', x - 39, y - 36 + Math.sin(frameCount * 0.12) * 2);
    }
}

function drawMazeWall(wall) {
    ctx.fillStyle = '#18243e'; ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = '#52698b'; ctx.fillRect(wall.x, wall.y, wall.w, 6);
    ctx.fillStyle = '#2c3d60';
    for (let y = wall.y + 13, row = 0; y < wall.y + wall.h - 4; y += 16, row++) {
        ctx.fillRect(wall.x + (row % 2 ? 3 : wall.w / 2), y, wall.w / 2 - 4, 2);
    }
    ctx.fillStyle = 'rgba(103, 232, 249, 0.65)';
    ctx.fillRect(wall.x + 4, wall.y + 10, 3, Math.max(4, wall.h - 20));
    ctx.fillStyle = '#1e293b'; ctx.fillRect(wall.x + wall.w - 8, wall.y + 7, 5, Math.max(4, wall.h - 14));
}

function drawClimbWall(wall) {
    ctx.fillStyle = '#26354a'; ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = '#6b8295'; ctx.fillRect(wall.x - 3, wall.y, wall.w + 6, 6);
    for (let y = wall.y + 12; y < wall.y + wall.h - 8; y += 18) {
        ctx.fillStyle = '#facc15'; ctx.fillRect(wall.x + 3, y, 5, 4);
        ctx.fillStyle = '#67e8f9'; ctx.fillRect(wall.x + wall.w - 8, y + 8, 5, 4);
    }
    const nearby = getActivePlayers().some(p =>
        p.x + p.w >= wall.x - 30 && p.x <= wall.x + wall.w + 30 &&
        p.y < wall.y + wall.h && p.y + p.h > wall.y
    );
    if (nearby) {
        ctx.fillStyle = '#fff7cc'; ctx.font = 'bold 10px monospace';
        ctx.fillText('APÓYATE + SALTA', wall.x - 46, wall.y - 9 + Math.sin(frameCount * 0.1) * 2);
    }
}

function drawPressurePlate(plate) {
    const pulse = plate.activated ? 1 : 0.55 + Math.sin(frameCount * 0.1) * 0.18;
    ctx.fillStyle = plate.activated ? '#34d399' : '#facc15';
    ctx.globalAlpha = pulse;
    ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(plate.x + 4, plate.y + 3, plate.w - 8, 3);
    if (!plate.activated && getActivePlayers().some(p =>
        Math.abs(p.x + p.w / 2 - (plate.x + plate.w / 2)) < 110
    )) {
        ctx.fillStyle = '#fff7cc'; ctx.font = 'bold 10px monospace';
        ctx.fillText('PISA O USA X', plate.x - 17, plate.y - 8);
    }
}

function drawDoor(door) {
    const x = door.x, y = door.y - door.openProgress;
    if (door.openProgress >= door.h) {
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2;
        ctx.strokeRect(door.x, door.y, door.w, door.h);
        return;
    }
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x, y, door.w, door.h);
    ctx.fillStyle = door.open ? '#34d399' : '#64748b';
    ctx.fillRect(x + 4, y + 5, door.w - 8, door.h - 10);
    ctx.fillStyle = '#fde68a'; ctx.fillRect(x + 7, y + 14, door.w - 14, 4);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 7, y + 28, door.w - 14, 4);
}

function drawRelative(relative) {
    const x = Math.round(relative.x), y = Math.round(relative.y + Math.sin(frameCount * 0.08) * 1.5);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.3)'; ctx.fillRect(x - 5, y + 37, 34, 4);
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(x + 2, y + 15, 22, 21);
    ctx.fillStyle = '#f1c27d'; ctx.fillRect(x + 5, y + 2, 16, 16);
    ctx.fillStyle = '#4b3026'; ctx.fillRect(x + 4, y, 18, 6);
    ctx.fillRect(x + 6, y + 14, 14, 5);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 8, y + 8, 2, 2); ctx.fillRect(x + 16, y + 8, 2, 2);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 8, y + 19, 3, 5); ctx.fillRect(x + 15, y + 19, 3, 5);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 4, y + 36, 8, 5); ctx.fillRect(x + 16, y + 36, 8, 5);
    const nearby = getActivePlayers().some(p => Math.hypot(p.x - relative.x, p.y - relative.y) < 100);
    if (nearby && !relative.interacted) {
        ctx.fillStyle = '#fff7ed'; ctx.fillRect(x - 22, y - 22, 124, 19);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1; ctx.strokeRect(x - 22, y - 22, 124, 19);
        ctx.fillStyle = '#172554'; ctx.font = 'bold 10px monospace';
        ctx.fillText('TÍO GABRIEL · ENTER', x - 17, y - 9);
    }
}

function drawCloudPlatform(cloud) {
    const puff = Math.sin(frameCount * 0.08 + cloud.phase) * 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)'; ctx.fillRect(cloud.x + 8, cloud.y + 13, cloud.w - 16, 5);
    ctx.fillStyle = '#dbeafe'; ctx.fillRect(cloud.x + 10, cloud.y + 5 + puff, cloud.w - 20, 10);
    ctx.fillRect(cloud.x + 18, cloud.y + puff, 18, 13);
    ctx.fillRect(cloud.x + cloud.w - 38, cloud.y + 2 + puff, 20, 11);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(cloud.x + 17, cloud.y + 3 + puff, 12, 4);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(cloud.x + 13, cloud.y + 13, cloud.w - 26, 3);
    if (frameCount % 42 < 3) {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(cloud.x + cloud.w / 2, cloud.y - 7, 3, 3);
    }
}

function drawTruckObstacle(truck) {
    const x = Math.round(truck.x), y = Math.round(truck.y);
    const wheel = Math.sin(frameCount * 0.14 + x) > 0;
    ctx.fillStyle = '#111827'; ctx.fillRect(x + 17, y + truck.h - 14, truck.w - 25, 16);
    ctx.fillStyle = wheel ? '#64748b' : '#334155';
    ctx.fillRect(x + 25, y + truck.h - 12, 16, 12);
    ctx.fillRect(x + truck.w - 42, y + truck.h - 12, 16, 12);
    ctx.fillStyle = truck.color || '#256d85';
    ctx.fillRect(x, y + 5, truck.w - 38, truck.h - 18);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 5, y + 10, truck.w - 48, 4);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 8, y + 23, truck.w - 56, 3);
    ctx.fillStyle = truck.cabColor || '#f97316';
    ctx.fillRect(x + truck.w - 52, y + 19, 52, truck.h - 32);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + truck.w - 42, y + 23, 24, 16);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(x + truck.w - 8, y + truck.h - 28, 6, 5);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 5, y + truck.h - 5, truck.w - 10, 4);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.strokeRect(x, y + 5, truck.w - 1, truck.h - 15);
}

function drawPet(pet, facing) {
    const x = Math.round(pet.x), y = Math.round(pet.y);
    const hop = Math.round(pet.taskWorking ? Math.abs(Math.sin(frameCount * 0.4)) * 6 : Math.abs(Math.sin(frameCount * 0.15)) * 3);
    const py = y - hop;
    const eyeX = facing === 1 ? x + 11 : x + 3;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)'; ctx.fillRect(x + 1, y + 10, 18, 3);
    if (pet.type === 'max') {
        ctx.fillStyle = '#713f12'; ctx.fillRect(x + 1, py + 4, 18, 10);
        ctx.fillStyle = '#c0843d'; ctx.fillRect(x + 3, py + 1, 13, 10);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 5, py + 4, 10, 6);
        ctx.fillStyle = '#22d3ee'; ctx.fillRect(x + 7, py + 5, 6, 4);
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + 14, py + 8, 6, 4);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 5, py - 2, 2, 4);
        ctx.fillStyle = '#f97316'; ctx.fillRect(x + 5, py - 4, 3, 2);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX, py + 2, 2, 2);
    } else if (pet.type === 'luna') {
        ctx.fillStyle = '#334155'; ctx.fillRect(x + 3, py + 2, 13, 12);
        ctx.fillStyle = '#64748b'; ctx.fillRect(x + 2, py - 1, 5, 6); ctx.fillRect(x + 12, py - 1, 5, 6);
        ctx.fillStyle = '#f472b6'; ctx.fillRect(x + 4, py, 2, 3); ctx.fillRect(x + 13, py, 2, 3);
        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 5, py + 5, 2, 2); ctx.fillRect(x + 12, py + 5, 2, 2);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX, py + 5, 2, 2);
        ctx.fillStyle = '#f472b6'; ctx.fillRect(x + (facing === 1 ? 15 : -3), py + 7, 7, 3);
    } else if (pet.type === 'pico') {
        const flap = Math.sin(frameCount * 0.38) * 4;
        ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 6, py + 3, 11, 10);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 3, py + 5 + flap, 6, 4); ctx.fillRect(x + 14, py + 5 - flap, 6, 4);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 10, py + 5, 2, 2);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + (facing === 1 ? 16 : 1), py + 7, 5, 3);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX + 3, py + 5, 2, 2);
    } else if (pet.type === 'tortu') {
        ctx.fillStyle = '#166534'; ctx.fillRect(x + 2, py + 7, 17, 7);
        ctx.fillStyle = '#65a30d'; ctx.fillRect(x + 5, py + 2, 12, 9);
        ctx.fillStyle = '#365314'; ctx.fillRect(x + 7, py + 4, 8, 5);
        ctx.fillStyle = '#bef264'; ctx.fillRect(x + 7, py + 5, 2, 2); ctx.fillRect(x + 12, py + 5, 2, 2);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX + 2, py + 5, 2, 2);
        ctx.fillStyle = '#a3e635'; ctx.fillRect(x + 1, py + 12, 4, 4); ctx.fillRect(x + 15, py + 12, 4, 4);
    } else if (pet.type === 'chispa') {
        const tail = Math.sin(frameCount * 0.3) * 4;
        ctx.fillStyle = '#a16207'; ctx.fillRect(x + 3, py + 4, 15, 8);
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + 5, py + 2, 11, 8);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 8, py + 4, 6, 4);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX, py + 4, 2, 2);
        ctx.fillStyle = '#f97316'; ctx.fillRect(x + 16, py + 8, 5 + tail, 2);
        ctx.fillStyle = '#fde047'; ctx.fillRect(x + 10, py, 2, 2);
    } else {
        ctx.fillStyle = '#075985'; ctx.fillRect(x + 2, py + 4, 17, 10);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(x + 4, py + 1, 13, 10);
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(x + 7, py + 4, 8, 3);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(eyeX, py + 5, 2, 2);
        ctx.fillStyle = '#f97316'; ctx.fillRect(x + (facing === 1 ? 16 : 0), py + 8, 5, 3);
        ctx.fillStyle = '#0ea5e9'; ctx.fillRect(x - 3, py + 10, 6, 4);
    }
    if (pet.type === 'max') {
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 2, py + 12, 3, 2);
        ctx.fillStyle = '#0e7490'; ctx.fillRect(x + 8, py + 11, 5, 2);
    } else if (pet.type === 'luna') {
        ctx.fillStyle = '#f9a8d4'; ctx.fillRect(x + 8, py + 1, 3, 2);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 3, py + 9, 3, 1); ctx.fillRect(x + 13, py + 9, 3, 1);
    } else if (pet.type === 'pico') {
        ctx.fillStyle = '#fca5a5'; ctx.fillRect(x + 5, py + 6, 3, 2); ctx.fillRect(x + 15, py + 6, 3, 2);
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(x + 9, py + 10, 5, 2);
    } else if (pet.type === 'tortu') {
        ctx.fillStyle = '#bef264'; ctx.fillRect(x + 8, py + 3, 2, 2); ctx.fillRect(x + 12, py + 3, 2, 2);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 4, py + 12, 3, 2);
    } else if (pet.type === 'chispa') {
        const spark = Math.round(Math.sin(frameCount * 0.35) * 2);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 18, py + spark, 2, 3);
        ctx.fillStyle = '#fff7ed'; ctx.fillRect(x + 8, py + 5, 2, 1);
    } else {
        const bubble = Math.round(Math.sin(frameCount * 0.12) * 2);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x + 1, py - 2 + bubble, 3, 3);
        ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 4, py + 12, 10, 2);
    }
    if (pet.taskWorking) {
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(x - 1, py - 4, 2, 2); ctx.fillRect(x + 18, py - 3, 2, 2);
    }
}

function drawPixelBoy(p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const moving = p.onGround && Math.abs(p.vx) > 0.5;
    const step = moving ? Math.round(Math.sin(p.animFrame) * 2) : 0;
    const bob = moving ? 0 : Math.round(Math.sin(frameCount * 0.08) * 0.5);
    const lift = p.vy < -1 ? 2 : p.vy > 1 ? 1 : 0;
    const py = y - lift - bob;
    const eyeShift = p.facing === 1 ? 1 : 0;
    const blink = frameCount % 210 < 5;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.36)'; ctx.fillRect(x + 2, y + 31, 20, 3);

    // Explorer backpack and straps
    ctx.fillStyle = '#78350f'; ctx.fillRect(x + 1, py + 18, 7, 10);
    ctx.fillStyle = '#b45309'; ctx.fillRect(x + 2, py + 19, 5, 7);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 3, py + 20, 3, 2);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(x + 4, py + 20, 1, 1);

    // Boots and moving legs
    ctx.fillStyle = '#172554';
    ctx.fillRect(x + 5, py + 25 + step, 6, 6 - step);
    ctx.fillRect(x + 14, py + 25 - step, 6, 6 + step);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x + 6, py + 26 + step, 4, 4 - step);
    ctx.fillRect(x + 15, py + 26 - step, 4, 4 + step);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 4, py + 30 + step, 8, 3);
    ctx.fillRect(x + 13, py + 30 - step, 8, 3);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 9, py + 31 + step, 2, 1);
    ctx.fillRect(x + 18, py + 31 - step, 2, 1);

    // Jacket, scarf, belt and utility pockets
    ctx.fillStyle = '#134e4a'; ctx.fillRect(x + 3, py + 17, 18, 11);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(x + 4, py + 18, 16, 8);
    ctx.fillStyle = '#2dd4bf'; ctx.fillRect(x + 5, py + 18, 8, 2);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(x + 6, py + 20, 3, 2);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(x + 1, py + 19, 4, 7);
    ctx.fillStyle = '#2dd4bf'; ctx.fillRect(x + 2, py + 20, 2, 3);
    ctx.fillStyle = '#f97316'; ctx.fillRect(x + 7, py + 16, 8, 3);
    ctx.fillStyle = '#fdba74'; ctx.fillRect(x + 8, py + 16, 5, 1);
    ctx.fillStyle = '#78350f'; ctx.fillRect(x + 4, py + 26, 16, 2);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 11, py + 26, 3, 2);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 12, py + 26, 1, 1);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(x + 19, py + 19, 3, 6);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(x + 17, py + 21, 3, 3);

    // Face, ears and layered hair
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(x + 4, py + 6, 16, 13);
    ctx.fillStyle = '#ffc9a9'; ctx.fillRect(x + 5, py + 7, 14, 11);
    ctx.fillStyle = '#f1a886'; ctx.fillRect(x + 6, py + 15, 12, 3);
    ctx.fillStyle = '#ffd8bd'; ctx.fillRect(x + 7, py + 8, 9, 2);
    ctx.fillStyle = '#ffc9a9'; ctx.fillRect(x + 3, py + 11, 3, 4); ctx.fillRect(x + 18, py + 11, 3, 4);
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(x + 5, py + 7, 4, 4); ctx.fillRect(x + 15, py + 7, 4, 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 8, py + 11, 3, blink ? 1 : 4); ctx.fillRect(x + 14, py + 11, 3, blink ? 1 : 4);
    if (!blink) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 9 + eyeShift, py + 12, 2, 3); ctx.fillRect(x + 15 + eyeShift, py + 12, 2, 3);
        ctx.fillStyle = '#fff';
        ctx.fillRect(x + 9 + eyeShift, py + 12, 1, 1); ctx.fillRect(x + 15 + eyeShift, py + 12, 1, 1);
    }
    ctx.fillStyle = '#8b4513'; ctx.fillRect(x + 8, py + 10, 4, 1); ctx.fillRect(x + 14, py + 10, 4, 1);
    ctx.fillStyle = '#f08c83'; ctx.fillRect(x + 6, py + 15, 2, 1); ctx.fillRect(x + 17, py + 15, 2, 1);
    ctx.fillStyle = '#9a3412'; ctx.fillRect(x + 11, py + 16, 4, 1);

    // Bright blue cap with a clear pixel highlight
    ctx.fillStyle = '#172554'; ctx.fillRect(x + 3, py + 4, 18, 5);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(x + 4, py + 2, 16, 5);
    ctx.fillStyle = '#60a5fa'; ctx.fillRect(x + 5, py + 2, 12, 2);
    ctx.fillStyle = '#bfdbfe'; ctx.fillRect(x + 6, py + 3, 5, 1);
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x + 2, py + 6, p.facing === 1 ? 13 : 18, 2);
    ctx.fillStyle = '#93c5fd'; ctx.fillRect(x + (p.facing === 1 ? 10 : 4), py + 6, 5, 1);

    // Compact sci-fi blaster
    const gunX = p.facing === 1 ? x + 18 : x - 5;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(gunX, py + 20, 9, 5);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(gunX + 1, py + 19, 7, 3);
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(gunX + (p.facing === 1 ? 6 : 1), py + 20, 2, 2);
    ctx.fillStyle = '#475569'; ctx.fillRect(gunX + 3, py + 24, 3, 3);
    ctx.strokeStyle = '#172554'; ctx.lineWidth = 1; ctx.strokeRect(x + 2, py + 6, 19, 22);
}

function drawPixelGirl(p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    const moving = p.onGround && Math.abs(p.vx) > 0.5;
    const step = moving ? Math.round(Math.sin(p.animFrame) * 2) : 0;
    const bob = moving ? 0 : Math.round(Math.sin(frameCount * 0.1) * 0.5);
    const lift = p.vy < -1 ? 2 : p.vy > 1 ? 1 : 0;
    const py = y - lift - bob;
    const eyeShift = p.facing === 1 ? 1 : 0;
    const blink = frameCount % 185 < 5;
    const hair = Math.round(Math.sin(frameCount * (moving ? 0.25 : 0.12)) * (moving ? 2 : 1));

    ctx.fillStyle = 'rgba(2, 6, 23, 0.34)'; ctx.fillRect(x + 1, y + 23, 18, 3);

    // Backpack, swinging pigtails and colorful bows
    ctx.fillStyle = '#6b214f'; ctx.fillRect(x + 1, py + 14, 5, 7);
    ctx.fillStyle = '#ec4899'; ctx.fillRect(x + 2, py + 15, 3, 4);
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 1, py + 4 + hair, 5, 11);
    ctx.fillRect(x + 15, py + 4 - hair, 5, 11);
    ctx.fillStyle = '#be123c'; ctx.fillRect(x + 2, py + 5 + hair, 3, 8);
    ctx.fillRect(x + 16, py + 5 - hair, 3, 8);
    ctx.fillStyle = '#f472b6'; ctx.fillRect(x + 1, py + 3 + hair, 5, 3);
    ctx.fillRect(x + 15, py + 3 - hair, 5, 3);
    ctx.fillStyle = '#fce7f3'; ctx.fillRect(x + 2, py + 4 + hair, 2, 1);
    ctx.fillRect(x + 16, py + 4 - hair, 2, 1);

    // Tights and tiny boots
    ctx.fillStyle = '#581c87'; ctx.fillRect(x + 5, py + 19 + step, 4, 3 - step);
    ctx.fillRect(x + 12, py + 19 - step, 4, 3 + step);
    ctx.fillStyle = '#7e22ce'; ctx.fillRect(x + 6, py + 20 + step, 2, 1);
    ctx.fillRect(x + 13, py + 20 - step, 2, 1);
    ctx.fillStyle = '#312e81'; ctx.fillRect(x + 4, py + 22 + step, 6, 2);
    ctx.fillRect(x + 11, py + 22 - step, 6, 2);
    ctx.fillStyle = '#f472b6'; ctx.fillRect(x + 4, py + 22 + step, 3, 1);
    ctx.fillRect(x + 12, py + 22 - step, 3, 1);

    // Dress with bright hem, collar and a star badge
    ctx.fillStyle = '#9a3412'; ctx.fillRect(x + 3, py + 13, 14, 9);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 4, py + 13, 12, 7);
    ctx.fillStyle = '#fde047'; ctx.fillRect(x + 5, py + 14, 9, 2);
    ctx.fillStyle = '#fb7185'; ctx.fillRect(x + 3, py + 19, 14, 3);
    ctx.fillStyle = '#fda4af'; ctx.fillRect(x + 4, py + 19, 11, 1);
    ctx.fillStyle = '#fff7b2'; ctx.fillRect(x + 9, py + 15, 3, 3);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(x + 10, py + 16, 1, 1);
    ctx.fillStyle = '#ffc9a9'; ctx.fillRect(x + 2, py + 14, 3, 6);
    ctx.fillRect(x + 16, py + 14, 3, 6);
    ctx.fillStyle = '#f1a886'; ctx.fillRect(x + 2, py + 18, 3, 2);
    ctx.fillRect(x + 16, py + 18, 3, 2);

    // Face, soft cheeks and expressive eyes
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 4, py + 5, 12, 11);
    ctx.fillStyle = '#ffc9a9'; ctx.fillRect(x + 4, py + 6, 12, 9);
    ctx.fillStyle = '#f1a886'; ctx.fillRect(x + 5, py + 13, 10, 2);
    ctx.fillStyle = '#ffd8bd'; ctx.fillRect(x + 6, py + 7, 7, 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 6, py + 9, 3, blink ? 1 : 3); ctx.fillRect(x + 12, py + 9, 3, blink ? 1 : 3);
    if (!blink) {
        ctx.fillStyle = '#312e81';
        ctx.fillRect(x + 7 + eyeShift, py + 10, 2, 2); ctx.fillRect(x + 13 + eyeShift, py + 10, 2, 2);
        ctx.fillStyle = '#fff'; ctx.fillRect(x + 7 + eyeShift, py + 10, 1, 1);
    }
    ctx.fillStyle = '#9a3412'; ctx.fillRect(x + 6, py + 8, 3, 1); ctx.fillRect(x + 12, py + 8, 3, 1);
    ctx.fillStyle = '#f08c83'; ctx.fillRect(x + 5, py + 12, 2, 1); ctx.fillRect(x + 14, py + 12, 2, 1);
    ctx.fillStyle = '#9a3412'; ctx.fillRect(x + 9, py + 14, 3, 1);

    // Thick, glossy fringe and signature hair clip
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 3, py + 3 + hair, 14, 5);
    ctx.fillStyle = '#be123c'; ctx.fillRect(x + 5, py + 3 + hair, 10, 3);
    ctx.fillStyle = '#fb7185'; ctx.fillRect(x + 6, py + 3 + hair, 6, 1);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 13, py + 5 + hair, 3, 2);
    ctx.fillStyle = '#fff7b2'; ctx.fillRect(x + 14, py + 5 + hair, 1, 1);

    // Tiny pink-and-cyan blaster
    const gunX = p.facing === 1 ? x + 16 : x - 5;
    ctx.fillStyle = '#831843'; ctx.fillRect(gunX, py + 15, 8, 4);
    ctx.fillStyle = '#f472b6'; ctx.fillRect(gunX + 1, py + 14, 6, 3);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(gunX + (p.facing === 1 ? 5 : 1), py + 15, 2, 2);
    ctx.strokeStyle = '#581c87'; ctx.lineWidth = 1; ctx.strokeRect(x + 3, py + 5, 14, 17);
}

function drawSpaceship(p) {
    const x = Math.round(p.x), y = Math.round(p.y);
    ctx.fillStyle = p.id === 1 ? '#3a86ff' : '#ff758f';
    ctx.beginPath(); ctx.moveTo(x + 12, y); ctx.lineTo(x + 28, y + 28); ctx.lineTo(x - 4, y + 28); ctx.fill();
    ctx.fillStyle = '#fee440'; ctx.fillRect(x + 9, y + 10, 6, 8); // Cabina
    ctx.fillStyle = '#ff5400'; ctx.fillRect(x + 8, y + 28, 8, 6 + Math.sin(frameCount * 0.6) * 3); // Propulsor
}

function drawTruckerBoss(boss) {
    const x = Math.round(boss.x), y = Math.round(boss.y);
    const step = Math.sin(frameCount * 0.15) * 3;
    const hammerSwing = Math.sin(frameCount * 0.12) * 8;
    if (boss.hitFlash > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, boss.w, boss.h); return; }

    ctx.fillStyle = '#111827'; ctx.fillRect(x + 12, y + 6, 62, 7);
    ctx.fillStyle = '#f97316'; ctx.fillRect(x + 17, y, 48, 10);
    ctx.fillStyle = '#ffc9a9'; ctx.fillRect(x + 20, y + 10, 48, 25);
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 18, y + 23, 52, 8);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 28, y + 17, 7, 7); ctx.fillRect(x + 52, y + 17, 7, 7);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 30, y + 18, 3, 3); ctx.fillRect(x + 54, y + 18, 3, 3);
    ctx.fillStyle = '#1d4ed8'; ctx.fillRect(x + 8, y + 34, 76, 43);
    ctx.fillStyle = '#60a5fa'; ctx.fillRect(x + 15, y + 38, 62, 7);
    ctx.fillStyle = '#172554'; ctx.fillRect(x + 16, y + 52, 58, 25);
    ctx.fillRect(x + 17, y + 75 + step, 20, 20 - step); ctx.fillRect(x + 51, y + 75 - step, 20, 20 + step);
    ctx.fillStyle = '#8d5524'; ctx.fillRect(x - 8, y + 26 + hammerSwing, 10, 44);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x - 25, y + 14 + hammerSwing, 34, 18);
    ctx.fillStyle = '#64748b'; ctx.fillRect(x - 22, y + 17 + hammerSwing, 28, 4);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 74, y + 42, 23, 12);
    ctx.strokeStyle = '#111827'; ctx.strokeRect(x + 8, y, 89, 95);
}

function drawHydraBoss(boss) {
    const x = Math.round(boss.x), y = Math.round(boss.y);
    const tail = Math.sin(frameCount * 0.18) * 7;
    if (boss.hitFlash > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, boss.w, boss.h); return; }
    ctx.fillStyle = '#0f766e'; ctx.fillRect(x + 12, y + 14, 58, 62);
    ctx.fillStyle = '#14b8a6'; ctx.fillRect(x + 20, y + 2, 46, 34);
    ctx.fillStyle = '#5eead4'; ctx.fillRect(x + 25, y + 5, 34, 8);
    ctx.fillStyle = '#083344'; ctx.fillRect(x + 30, y + 18, 7, 7); ctx.fillRect(x + 51, y + 18, 7, 7);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 31, y + 19, 3, 3); ctx.fillRect(x + 52, y + 19, 3, 3);
    ctx.fillStyle = '#0e7490'; ctx.fillRect(x + 4, y + 45 + tail, 28, 11); ctx.fillRect(x + 50, y + 45 - tail, 28, 11);
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x + 10, y + 48 + tail, 14, 4); ctx.fillRect(x + 56, y + 48 - tail, 14, 4);
    ctx.fillStyle = '#64748b'; ctx.fillRect(x + 34, y + 57, 8, 25);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 27, y + 79, 24, 5);
    ctx.strokeStyle = '#042f2e'; ctx.strokeRect(x + 12, y + 2, 58, 79);
}

function drawDirectorBoss(boss) {
    const x = Math.round(boss.x), y = Math.round(boss.y);
    const cape = Math.sin(frameCount * 0.12) * 5;
    if (boss.hitFlash > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x, y, boss.w, boss.h); return; }
    ctx.fillStyle = '#312e81'; ctx.fillRect(x + 10, y + 28, 68, 64);
    ctx.fillStyle = '#be123c'; ctx.fillRect(x + 5, y + 48, 15, 44 + cape); ctx.fillRect(x + 68, y + 48, 16, 44 - cape);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x + 23, y + 7, 44, 37);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 19, y + 19, 52, 10);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 24, y + 22, 12, 4); ctx.fillRect(x + 53, y + 22, 12, 4);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 27, y + 21, 4, 4); ctx.fillRect(x + 58, y + 21, 4, 4);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 23, y + 32, 44, 5);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 40, y + 47, 12, 20);
    ctx.fillStyle = '#111827'; ctx.fillRect(x + 23, y + 92, 18, 8); ctx.fillRect(x + 52, y + 92, 18, 8);
    ctx.strokeStyle = '#1e1b4b'; ctx.strokeRect(x + 8, y + 4, 72, 96);
}

function drawPlayerCar(y) {
    const x = PLAYER_CAR_X;
    const wheel = Math.sin(frameCount * 0.5) * 2;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)'; ctx.fillRect(x - 5, y + 45, PLAYER_CAR_WIDTH + 14, 7);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(x + 25, y + 39, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 88, y + 39, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 22, y + 35 + wheel, 8, 3); ctx.fillRect(x + 85, y + 35 - wheel, 8, 3);
    ctx.fillStyle = '#991b1b'; ctx.fillRect(x, y + 18, PLAYER_CAR_WIDTH, 20);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 11, y + 10, 68, 18);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 20, y + 13, 25, 11); ctx.fillRect(x + 50, y + 13, 22, 11);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x + 4, y + 26, 7, 5); ctx.fillRect(x + PLAYER_CAR_WIDTH - 10, y + 26, 7, 5);
    ctx.fillStyle = '#111827'; ctx.fillRect(x + 74, y + 26, 24, 7);
    ctx.fillStyle = '#475569'; ctx.fillRect(x + 77, y + 3, 29, 7);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 87, y - 1, 16, 7);
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(x + 91, y + 1, 8, 3);
    ctx.fillStyle = '#fdba74'; ctx.fillRect(x + 26, y + 7, 7, 7);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2; ctx.strokeRect(x, y + 10, PLAYER_CAR_WIDTH, 28);
}

function drawDriveScene() {
    drawPlayerCar(players[0].y);
    if (gameMode === '2p') {
        ctx.fillStyle = '#f9a8d4'; ctx.fillRect(220, players[1].y - 2, 7, 7);
        ctx.fillStyle = '#facc15'; ctx.fillRect(228, players[1].y, 3, 3);
    }
    for (const en of enemies) {
        const x = Math.round(en.x), y = Math.round(en.y);
        if (en.type === 'van') {
            ctx.fillStyle = '#111827'; ctx.fillRect(x + 5, y + 21, 13, 7); ctx.fillRect(x + 37, y + 21, 13, 7);
            ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x, y + 5, 54, 22);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 6, y + 1, 32, 12);
            ctx.fillStyle = '#93c5fd'; ctx.fillRect(x + 10, y + 4, 11, 7); ctx.fillRect(x + 25, y + 4, 10, 7);
            ctx.fillStyle = '#facc15'; ctx.fillRect(x + 45, y + 10, 7, 5);
        } else {
            const bounce = Math.sin(frameCount * 0.32 + x) * 2;
            ctx.fillStyle = '#111827'; ctx.fillRect(x + 5, y + 23, 11, 6); ctx.fillRect(x + 35, y + 23, 11, 6);
            ctx.fillStyle = '#334155'; ctx.fillRect(x + 2, y + 16 + bounce, 48, 7);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 18, y + 7 + bounce, 18, 12);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 20, y + 9 + bounce, 14, 5);
            ctx.fillStyle = '#fde047'; ctx.fillRect(x + 3, y + 16 + bounce, 5, 3);
        }
        ctx.strokeStyle = '#0f172a'; ctx.strokeRect(x, y, en.w, en.h);
    }
    for (const bul of bullets) {
        ctx.fillStyle = bul.color; ctx.fillRect(bul.x, bul.y, bul.w, bul.h);
        ctx.fillStyle = '#fff'; ctx.fillRect(bul.x + bul.w - 6, bul.y + 2, 4, 3);
    }
    for (const eb of enemyBullets) { ctx.fillStyle = '#fb923c'; ctx.fillRect(eb.x, eb.y, eb.w, eb.h); }
    ctx.fillStyle = '#0f172a'; ctx.fillRect(24, 22, 180, 13);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(26, 24, 176 * vehicleHealth / 100, 9);
    ctx.strokeStyle = '#f8fafc'; ctx.strokeRect(24, 22, 180, 13);
    ctx.fillStyle = '#fff'; ctx.font = '12px monospace'; ctx.fillText('BLINDAJE', 28, 18);
}

function drawRescueHelicopter() {
    const x = Math.round(helicopterState.x), y = Math.round(helicopterState.y);
    const rotor = Math.sin(frameCount * 0.6) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.82, 0.82);
    const hover = Math.sin(frameCount * 0.12) * 2;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)'; ctx.fillRect(-2, 51, 112, 6);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.08)'; ctx.beginPath();
    ctx.moveTo(12, 31); ctx.lineTo(-2, 92); ctx.lineTo(48, 92); ctx.fill();
    ctx.fillStyle = '#0f766e'; ctx.fillRect(-30, 19 + hover, 52, 10);
    ctx.fillStyle = '#14b8a6'; ctx.fillRect(-24, 14 + hover, 30, 5);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(2, 8 + hover, 84, 38);
    ctx.fillRect(72, 15 + hover, 40, 23);
    ctx.fillStyle = '#134e4a'; ctx.fillRect(19, 4 + hover, 49, 11);
    ctx.fillStyle = '#67e8f9'; ctx.fillRect(12, 13 + hover, 27, 16); ctx.fillRect(44, 13 + hover, 27, 16);
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(16, 15 + hover, 8, 3); ctx.fillRect(48, 15 + hover, 8, 3);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(104, 22 + hover, 8, 6);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(20, 45 + hover, 70, 5);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(28, 45 + hover, 5, 11); ctx.fillRect(80, 45 + hover, 5, 11);
    ctx.fillRect(17, 55 + hover, 80, 4);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(24, 1 + hover, 62, 4);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(51, -2 + rotor + hover, 5, 7);
    ctx.fillStyle = '#64748b'; ctx.fillRect(32, -4 + rotor + hover, 46, 3);
    ctx.fillStyle = '#334155'; ctx.fillRect(2, 19 + hover, 7, 5);
    ctx.fillStyle = '#facc15'; ctx.fillRect(1, 19 + hover, 3, 3);
    ctx.fillStyle = '#64748b'; ctx.fillRect(-38, 21 + Math.sin(frameCount * 0.35) * 2 + hover, 11, 3);
    ctx.restore();
    if (helicopterState.invulnerable > 0 && Math.floor(frameCount / 4) % 2 === 0) {
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2; ctx.strokeRect(x + 5, y + 5, 88, 42);
    }
}

function drawAirEnemy(enemy) {
    const x = Math.round(enemy.x), y = Math.round(enemy.y);
    const propeller = Math.sin(frameCount * 0.75 + x) * 3;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)'; ctx.fillRect(x - 5, y + 22, 48, 4);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 5, y + 7, 32, 13);
    ctx.fillStyle = '#7f1d1d'; ctx.fillRect(x + 9, y + 4, 25, 16);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 15, y + 2, 19, 10);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x + 21, y + 5, 10, 5);
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 2, y + 11, 48, 4);
    ctx.fillRect(x + 19, y, 4, 23);
    ctx.fillStyle = '#facc15'; ctx.fillRect(x + 4, y + 13, 4, 3);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 1, y + 8, 8, 3);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 17, y - 3 + propeller, 10, 3);
    ctx.fillStyle = '#fb923c'; ctx.fillRect(x + 37, y + 16, 6, 3);
}

function drawSkycraft(boss) {
    const x = Math.round(boss.x), y = Math.round(boss.y);
    const rotor = Math.sin(frameCount * 0.48) * 4;
    const engineFlicker = Math.sin(frameCount * 0.65) * 2;
    ctx.fillStyle = '#111827'; ctx.fillRect(x - 24, y + 31, boss.w + 38, 23);
    ctx.fillStyle = '#374151'; ctx.fillRect(x + 18, y + 8, 93, 62);
    ctx.fillStyle = '#581c87'; ctx.fillRect(x + 28, y + 2, 82, 62);
    ctx.fillStyle = '#7e22ce'; ctx.fillRect(x + 35, y + 8, 67, 46);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 3, y + 27, 37, 27);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 88, y + 12, 39, 36);
    ctx.fillStyle = '#f97316';
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#f97316' : '#facc15';
        ctx.fillRect(x + 43 + i * 12, y + 58 + engineFlicker, 5, 5);
    }
    ctx.fillStyle = '#c4b5fd';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 44 + i * 15, y + 19, 9, 8);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x + 2, y + 50, 23, 8);
    ctx.fillStyle = '#64748b'; ctx.fillRect(x + 47, y - 5, 47, 5);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + 68, y - 8 + rotor, 6, 8);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x + 54, y - 10 + rotor, 34, 3);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 115, y + 18, 8, 5);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(x + 117, y + 19, 4, 3);
}

function drawHelicopterScene(lvl) {
    for (const enemy of enemies) drawAirEnemy(enemy);
    if (activeBoss) {
        drawSkycraft(activeBoss);
        ctx.fillStyle = '#111827'; ctx.fillRect(500, 18, 270, 10);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(502, 20, 266 * activeBoss.hp / activeBoss.maxHp, 6);
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px monospace';
        ctx.fillText('AERONAVE DEL DIRECTOR', 506, 14);
    }
    for (const bullet of bullets) {
        ctx.fillStyle = bullet.color; ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(bullet.x + 3, bullet.y + 2, Math.max(2, bullet.w - 8), 2);
    }
    for (const bullet of enemyBullets) {
        ctx.fillStyle = bullet.kind === 'skybolt' ? '#c084fc' : '#fb7185';
        ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(bullet.x + 2, bullet.y + 2, 3, 3);
    }
    drawRescueHelicopter();
    for (const particle of particles) {
        ctx.fillStyle = particle.color; ctx.fillRect(particle.x, particle.y, 4, 4);
    }
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px monospace';
    ctx.fillText(lvl.task.title, 20, 34);
}

function drawRescueCell(point, open) {
    const x = Math.round(point.x), y = Math.round(point.y);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x - 32, y - 8, 64, 46);
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 27, y - 4, 54, 38);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(x - 9, y + 4, 18, 9);
    ctx.fillStyle = '#f1c27d'; ctx.fillRect(x - 7, y + 9, 14, 13);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(x - 8, y + 5, 16, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, y + 13, 2, 2); ctx.fillRect(x + 3, y + 13, 2, 2);
    ctx.fillStyle = '#0f766e'; ctx.fillRect(x - 11, y + 22, 22, 13);
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(x - 7, y + 25, 14, 8);
    ctx.fillStyle = '#0e7490'; ctx.fillRect(x - 3, y + 25, 6, 8);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(x - 12, y + 34, 9, 4); ctx.fillRect(x + 3, y + 34, 9, 4);
    if (open) {
        ctx.fillStyle = '#67e8f9'; ctx.fillRect(x + 23, y + 3, 3, 28);
        ctx.fillStyle = '#facc15'; ctx.fillRect(x + 19, y + 13, 3, 3);
    } else {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x - 22, y - 3, 3, 37); ctx.fillRect(x - 8, y - 3, 3, 37);
        ctx.fillRect(x + 6, y - 3, 3, 37); ctx.fillRect(x + 20, y - 3, 3, 37);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 25, y + 1, 4, 6);
    }
}

function draw() {
    const lvl = levels[currentLevel];
    drawBackground(lvl);
    drawScenery(lvl);

    if (lvl.mode === 'drive') {
        drawDriveScene();
        drawAtmosphere(lvl);
        return;
    }

    if (lvl.mode === 'helicopter') {
        drawHelicopterScene(lvl);
        drawAtmosphere(lvl);
        return;
    }

    if (lvl.mode === 'space') {
        // Dibujar Modo Naves Vertical (Capítulos 11 a 15)
        for (const en of enemies) {
            if (en.type === 'space_octo') drawLargeAnimals({ ...en, type: 'octopus' });
            else {
                ctx.fillStyle = '#9d4edd'; ctx.fillRect(en.x, en.y + 8, 36, 14);
                ctx.fillStyle = '#00f5d4'; ctx.fillRect(en.x + 10, en.y + 2, 16, 8);
            }
        }
        if (activeBoss) {
            ctx.fillStyle = activeBoss.hitFlash > 0 ? '#fff' : '#7209b7';
            ctx.fillRect(activeBoss.x, activeBoss.y, activeBoss.w, activeBoss.h);
            ctx.fillStyle = '#fee440'; ctx.fillRect(activeBoss.x + 70, activeBoss.y + 20, 40, 20);
            ctx.fillStyle = '#111'; ctx.fillRect(activeBoss.x, activeBoss.y - 16, activeBoss.w, 8);
            ctx.fillStyle = '#ff4d6d'; ctx.fillRect(activeBoss.x, activeBoss.y - 16, (activeBoss.hp / activeBoss.maxHp) * activeBoss.w, 8);
        }
        for (const bul of bullets) { ctx.fillStyle = bul.color; ctx.fillRect(bul.x, bul.y, bul.w, bul.h); }
        for (const eb of enemyBullets) { ctx.fillStyle = '#ff4d6d'; ctx.fillRect(eb.x, eb.y, eb.w, eb.h); }
        getActivePlayers().forEach(p => drawSpaceship(p));
        for (const pt of particles) { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, 4, 4); }
        drawAtmosphere(lvl);
        return;
    }

    ctx.save();
    ctx.translate(-Math.round(cameraX), -Math.round(cameraY));

    drawTreesAndProps(lvl);

    const palette = lvl.theme === 'tunnel'
        ? { side: '#334155', top: '#64748b', trim: '#fbbf24' }
        : lvl.theme === 'water'
            ? { side: '#164e63', top: '#22d3ee', trim: '#a5f3fc' }
            : lvl.theme === 'reactor'
            ? { side: '#334155', top: '#64748b', trim: '#22d3ee' }
            : lvl.theme === 'maze'
                ? { side: '#263452', top: '#8191b5', trim: '#67e8f9' }
            : lvl.theme === 'wind'
                ? { side: '#475569', top: '#94a3b8', trim: '#c4b5fd' }
                : lvl.theme === 'street'
                    ? { side: '#343a40', top: '#6c757d', trim: '#cbd5e1' }
                    : { side: '#582f0e', top: '#52b788', trim: '#95d5b2' };
    for (const p of [...lvl.platforms, ...(lvl.crumblePlatforms || []).filter(item => !item.gone)]) {
        ctx.fillStyle = p.started ? '#a16207' : palette.side;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = p.started ? '#fbbf24' : palette.top;
        ctx.fillRect(p.x, p.y, p.w, 6);
        ctx.fillStyle = palette.trim;
        if (p.w > 90) for (let x = p.x + 14; x < p.x + p.w - 8; x += 44) ctx.fillRect(x, p.y + 12, 4, 3);
    }
    for (const wall of lvl.mazeWalls || []) drawMazeWall(wall);
    for (const wall of lvl.climbWalls || []) drawClimbWall(wall);
    for (const plate of lvl.pressurePlates || []) drawPressurePlate(plate);
    for (const door of lvl.doors || []) drawDoor(door);
    if (lvl.relative) drawRelative(lvl.relative);
    for (const cloud of lvl.cloudPlatforms || []) drawCloudPlatform(cloud);
    for (const truck of trucks) drawTruckObstacle(truck);
    for (const bird of birds) drawBird(bird);
    if (lvl.miniGame) drawSignalConsole(lvl.miniGame);
    for (const ladder of lvl.ladders || []) {
        ctx.fillStyle = '#d97706'; ctx.fillRect(ladder.x, ladder.y, 5, ladder.h); ctx.fillRect(ladder.x + 22, ladder.y, 5, ladder.h);
        ctx.fillStyle = '#fde68a';
        for (let y = ladder.y + 8; y < ladder.y + ladder.h; y += 14) ctx.fillRect(ladder.x + 5, y, 17, 3);
    }
    for (const gate of lvl.waterGates || []) {
        if (waterGateIsOpen(gate)) continue;
        ctx.fillStyle = '#0e7490'; ctx.fillRect(gate.x, gate.y, gate.w, gate.h);
        ctx.fillStyle = '#67e8f9';
        for (let y = gate.y + 4; y < gate.y + gate.h; y += 18) ctx.fillRect(gate.x + 3, y, gate.w - 6, 5);
    }
    for (const bubble of lvl.airPockets || []) {
        if (bubble.collected) continue;
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc(bubble.x, bubble.y + Math.sin(frameCount * 0.08) * 3, bubble.radius, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.35)'; ctx.fill();
    }
    for (const hazard of lvl.hazards || []) {
        const active = isHazardActive(hazard);
        if (!active) {
            if (hazard.type === 'laser') {
                ctx.fillStyle = '#334155';
                ctx.fillRect(hazard.x, hazard.y - 7, 6, hazard.h + 14);
                ctx.fillRect(hazard.x + hazard.w - 6, hazard.y - 7, 6, hazard.h + 14);
                ctx.fillStyle = '#64748b';
                ctx.fillRect(hazard.x + 2, hazard.y + hazard.h / 2 - 1, hazard.w - 4, 2);
            } else {
                ctx.fillStyle = '#475569'; ctx.fillRect(hazard.x, hazard.y + hazard.h - 6, hazard.w, 6);
            }
            continue;
        }
        if (hazard.type === 'laser') {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(hazard.x, hazard.y - 7, 6, hazard.h + 14);
            ctx.fillRect(hazard.x + hazard.w - 6, hazard.y - 7, 6, hazard.h + 14);
            const pulse = 0.65 + Math.sin(frameCount * 0.24) * 0.25;
            ctx.globalAlpha = pulse;
            ctx.fillStyle = '#ef4444'; ctx.fillRect(hazard.x + 5, hazard.y + hazard.h / 2 - 3, hazard.w - 10, 6);
            ctx.fillStyle = '#fecaca'; ctx.fillRect(hazard.x + 5, hazard.y + hazard.h / 2 - 1, hazard.w - 10, 2);
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(hazard.x + 1, hazard.y - 4, 4, 5);
            ctx.fillRect(hazard.x + hazard.w - 5, hazard.y - 4, 4, 5);
            continue;
        }
        if (hazard.type === 'spikes') {
            ctx.fillStyle = '#334155'; ctx.fillRect(hazard.x, hazard.y + hazard.h - 5, hazard.w, 5);
            ctx.fillStyle = '#cbd5e1';
            const spikeWidth = 12;
            for (let x = hazard.x; x < hazard.x + hazard.w; x += spikeWidth) {
                ctx.beginPath();
                ctx.moveTo(x, hazard.y + hazard.h - 4);
                ctx.lineTo(x + spikeWidth / 2, hazard.y + 2);
                ctx.lineTo(Math.min(x + spikeWidth, hazard.x + hazard.w), hazard.y + hazard.h - 4);
                ctx.fill();
            }
            ctx.fillStyle = '#64748b';
            for (let x = hazard.x + 3; x < hazard.x + hazard.w; x += spikeWidth) ctx.fillRect(x, hazard.y + hazard.h - 3, 3, 2);
            ctx.fillStyle = '#f8fafc';
            for (let x = hazard.x + 4; x < hazard.x + hazard.w; x += spikeWidth) ctx.fillRect(x, hazard.y + 7, 2, 5);
            if (Math.floor(frameCount / 16) % 2 === 0) {
                ctx.fillStyle = '#f97316';
                ctx.fillRect(hazard.x + 3, hazard.y + hazard.h - 9, 4, 3);
                ctx.fillRect(hazard.x + hazard.w - 7, hazard.y + hazard.h - 9, 4, 3);
            }
            continue;
        }
        if (hazard.type === 'steam') {
            ctx.fillStyle = '#475569'; ctx.fillRect(hazard.x, hazard.y + hazard.h - 6, hazard.w, 6);
            for (let puff = 0; puff < 4; puff++) {
                const rise = (frameCount * 1.4 + puff * 17) % hazard.h;
                ctx.fillStyle = `rgba(226, 232, 240, ${0.72 - rise / (hazard.h * 2)})`;
                ctx.fillRect(hazard.x + 5 + (puff % 2) * 13, hazard.y + hazard.h - rise, 9, 8);
            }
            continue;
        }
        ctx.save(); ctx.translate(hazard.x + hazard.w / 2, hazard.y + hazard.h / 2);
        ctx.fillStyle = '#334155'; ctx.fillRect(-hazard.w / 2, -hazard.h / 2, hazard.w, hazard.h);
        ctx.rotate(frameCount * 0.09);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-3, -hazard.h / 2 + 3, 6, hazard.h - 6);
        ctx.fillRect(-hazard.w / 2 + 3, -3, hazard.w - 6, 6);
        ctx.restore();
    }
    for (const zone of lvl.windZones || []) {
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const y = zone.y + 22 + i * Math.max(20, (zone.h - 40) / 5);
            const offset = (frameCount * (zone.force > 0 ? 2 : -2) + i * 31) % zone.w;
            ctx.beginPath();
            ctx.moveTo(zone.x + offset, y);
            ctx.lineTo(zone.x + Math.min(zone.w, offset + 26), y);
            ctx.stroke();
        }
        ctx.restore();
    }
    const t = lvl.task;
    ctx.fillStyle = t.done ? 'rgba(6, 214, 160, 0.35)' : 'rgba(254, 228, 64, 0.28)';
    ctx.fillRect(t.x, t.y, t.w, t.h);
    ctx.strokeStyle = t.done ? '#06d6a0' : '#fee440'; ctx.strokeRect(t.x, t.y, t.w, t.h);
    if (lvl.rescuePoint) drawRescueCell(lvl.rescuePoint, lvl.task.done);
    for (const barrel of barrels) {
        if (barrel.destroyed) continue;
        ctx.fillStyle = '#7f1d1d'; ctx.fillRect(barrel.x, barrel.y, barrel.w, barrel.h);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(barrel.x + 3, barrel.y + 3, barrel.w - 6, barrel.h - 6);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(barrel.x + 5, barrel.y + 7, barrel.w - 10, 3);
        ctx.fillStyle = '#1f2937'; ctx.fillRect(barrel.x + 4, barrel.y + 14, barrel.w - 8, 4);
        ctx.strokeStyle = '#450a0a'; ctx.strokeRect(barrel.x, barrel.y, barrel.w, barrel.h);
    }
    for (const explosion of explosions) {
        const progress = 1 - explosion.timer / explosion.maxTimer;
        const radius = 10 + explosion.radius * progress;
        ctx.fillStyle = `rgba(249, 115, 22, ${1 - progress})`;
        ctx.beginPath(); ctx.arc(explosion.x, explosion.y, radius, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(254, 240, 138, ${1 - progress})`;
        ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(explosion.x, explosion.y, radius * 0.65, 0, Math.PI * 2); ctx.stroke();
    }
    for (const crate of secretCrates) {
        if (crate.broken) continue;
        const pulse = Math.round((Math.sin(frameCount * 0.08) + 1) * 2);
        ctx.fillStyle = '#172554'; ctx.fillRect(crate.x, crate.y, crate.w, crate.h);
        ctx.fillStyle = '#475569'; ctx.fillRect(crate.x + 3, crate.y + 3, crate.w - 6, crate.h - 6);
        ctx.fillStyle = '#64748b'; ctx.fillRect(crate.x + 5, crate.y + 5, crate.w - 10, 3);
        ctx.fillStyle = '#facc15'; ctx.fillRect(crate.x + 5, crate.y + 13, crate.w - 10, 3);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(crate.x + 7, crate.y + 19, crate.w - 14, 5);
        ctx.fillStyle = '#67e8f9'; ctx.fillRect(crate.x + 10, crate.y + 20, crate.w - 20, 3);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(crate.x + 2, crate.y + 2, 2 + pulse, 2);
        ctx.fillRect(crate.x + crate.w - 4, crate.y + crate.h - 4, 2 + pulse, 2);
        ctx.strokeStyle = '#0f172a'; ctx.strokeRect(crate.x, crate.y, crate.w, crate.h);
    }
    for (const passage of secretPassages) {
        if (passage.revealed) continue;
        const sarahNearby = getActivePlayers().some(p =>
            p.id === 2 && Math.hypot(p.x + p.w / 2 - passage.x, p.y + p.h / 2 - passage.y) < 120
        );
        ctx.fillStyle = sarahNearby ? 'rgba(217, 70, 239, 0.3)' : 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(passage.x - 3, passage.y - 3, passage.w + 6, passage.h + 6);
        ctx.strokeStyle = sarahNearby ? '#f0abfc' : '#64748b';
        ctx.lineWidth = 2; ctx.strokeRect(passage.x, passage.y, passage.w, passage.h);
        if (sarahNearby) {
            ctx.fillStyle = '#fdf4ff'; ctx.font = 'bold 10px monospace';
            ctx.fillText('SARAH ✦', passage.x - 17, passage.y - 8);
        }
    }
    for (const pickup of secretPickups) {
        const bob = Math.round(Math.sin(frameCount * 0.12 + pickup.x) * 2);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(pickup.x, pickup.y + bob, pickup.w, pickup.h);
        ctx.fillStyle = '#0ea5e9'; ctx.fillRect(pickup.x + 2, pickup.y + 2 + bob, pickup.w - 4, pickup.h - 4);
        ctx.fillStyle = '#a5f3fc'; ctx.fillRect(pickup.x + 4, pickup.y + 4 + bob, pickup.w - 8, 3);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(pickup.x + 6, pickup.y + 9 + bob, 4, 3);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(pickup.x + 7, pickup.y + 10 + bob, 2, 1);
        ctx.strokeStyle = '#cffafe'; ctx.strokeRect(pickup.x, pickup.y + bob, pickup.w, pickup.h);
    }
    if (!t.done && t.progress > 0) {
        ctx.fillStyle = '#06d6a0'; ctx.fillRect(t.x, t.y - 10, (t.progress / t.goal) * t.w, 5);
    }
    for (const g of lvl.gems) {
        const bob = Math.sin(frameCount * 0.1 + g.x) * 4;
        ctx.fillStyle = '#00f5d4';
        ctx.beginPath(); ctx.moveTo(g.x, g.y - 8 + bob); ctx.lineTo(g.x + 7, g.y + bob);
        ctx.lineTo(g.x, g.y + 8 + bob); ctx.lineTo(g.x - 7, g.y + bob); ctx.fill();
    }
    if (selectedPet === 'max') {
        for (const g of lvl.secretGems || []) {
            if (g.collected) continue;
            const bob = Math.sin(frameCount * 0.12 + g.x) * 4;
            ctx.fillStyle = '#facc15'; ctx.fillRect(g.x - 5, g.y - 5 + bob, 10, 10);
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(g.x - 2, g.y - 3 + bob, 4, 4);
        }
    }
    if (!activeBoss) {
        ctx.fillStyle = '#fee440';
        ctx.fillRect(lvl.goal.x, lvl.goal.y, 4, lvl.goal.h);
        ctx.fillRect(lvl.goal.x + 4, lvl.goal.y, 26, 16);
    }
    for (const en of enemies) {
        if (['rat', 'wolf', 'tiger'].includes(en.type)) drawWildlifeEnemy(en);
        else if (['bear', 'croc', 'octopus'].includes(en.type)) drawLargeAnimals(en);
        else if (en.type === 'slime') {
            const squish = Math.sin(frameCount * 0.25) * 4;
            ctx.fillStyle = '#9d4edd'; ctx.fillRect(en.x - squish / 2, en.y + squish, en.w + squish, en.h - squish);
            ctx.fillStyle = '#c77dff'; ctx.fillRect(en.x + 3, en.y + 4 + squish, 7, 3);
            ctx.fillStyle = '#fff'; ctx.fillRect(en.x + 5, en.y + 7 + squish, 4, 4); ctx.fillRect(en.x + 15, en.y + 7 + squish, 4, 4);
            ctx.fillStyle = '#3c096c'; ctx.fillRect(en.x + 8, en.y + 15 + squish, 9, 2);
        } else if (en.type === 'bat') {
            const wing = Math.sin(frameCount * 0.45) * 8;
            ctx.fillStyle = '#3c096c'; ctx.fillRect(en.x + 6, en.y + 5, 16, 12);
            ctx.fillStyle = '#7b2cbf'; ctx.fillRect(en.x - 6, en.y + wing, 12, 6); ctx.fillRect(en.x + 22, en.y + wing, 12, 6);
            ctx.fillStyle = '#c77dff'; ctx.fillRect(en.x - 3, en.y + wing + 1, 7, 2); ctx.fillRect(en.x + 25, en.y + wing + 1, 7, 2);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(en.x + 10, en.y + 9, 3, 3); ctx.fillRect(en.x + 17, en.y + 9, 3, 3);
        } else if (en.type === 'copyling') {
            const bob = Math.sin(frameCount * 0.16 + en.x) * 2;
            const pulse = 0.65 + Math.sin(frameCount * 0.12) * 0.2;
            ctx.fillStyle = 'rgba(103, 232, 249, 0.25)'; ctx.fillRect(en.x + 2, en.y + en.h - 2, en.w - 4, 5);
            ctx.fillStyle = '#312e81'; ctx.fillRect(en.x + 4, en.y + 8 + bob, en.w - 8, en.h - 8);
            ctx.fillStyle = '#8b5cf6'; ctx.fillRect(en.x + 2, en.y + 4 + bob, en.w - 4, 16);
            ctx.fillStyle = '#c4b5fd'; ctx.fillRect(en.x + 7, en.y + 1 + bob, en.w - 14, 8);
            ctx.globalAlpha = pulse;
            ctx.fillStyle = '#67e8f9'; ctx.fillRect(en.x + 7, en.y + 10 + bob, 5, 5);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(en.x + en.w - 12, en.y + 10 + bob, 5, 5);
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#1e1b4b'; ctx.fillRect(en.x + 8, en.y + 20 + bob, 14, 3);
            ctx.fillStyle = '#ddd6fe'; ctx.fillRect(en.x + 1, en.y + 12 + bob, 3, 10);
            ctx.fillRect(en.x + en.w - 4, en.y + 12 + bob, 3, 10);
        } else if (en.type === 'turret') {
            const recoil = en.shootTimer < 8 ? 2 : 0;
            ctx.fillStyle = '#1e293b'; ctx.fillRect(en.x + 5, en.y + 17, en.w - 10, en.h - 17);
            ctx.fillStyle = '#475569'; ctx.fillRect(en.x, en.y + 9, en.w, 12);
            ctx.fillStyle = '#64748b'; ctx.fillRect(en.x + en.w / 2 - 7, en.y + 2, 14, 11);
            const target = getActivePlayers()[0];
            const angle = target ? Math.atan2(target.y + target.h / 2 - (en.y + 13), target.x + target.w / 2 - (en.x + en.w / 2)) : 0;
            ctx.save(); ctx.translate(en.x + en.w / 2, en.y + 13); ctx.rotate(angle);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(0, -3, 19 + recoil, 6);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(9 + recoil, -2, 7, 4);
            ctx.fillStyle = '#facc15'; ctx.fillRect(15 + recoil, -1, 4, 2);
            ctx.restore();
            ctx.fillStyle = '#ef4444'; ctx.fillRect(en.x + en.w / 2 - 3, en.y + 5, 6, 4);
            ctx.fillStyle = Math.sin(frameCount * 0.2) > 0 ? '#facc15' : '#f97316';
            ctx.fillRect(en.x + 2, en.y + 11, 3, 3);
            ctx.fillRect(en.x + en.w - 5, en.y + 11, 3, 3);
            ctx.strokeStyle = '#0f172a'; ctx.strokeRect(en.x, en.y + 8, en.w, en.h - 8);
        } else if (en.type === 'drone') {
            const bob = Math.sin(frameCount * 0.18 + en.x) * 3;
            ctx.fillStyle = '#0f172a'; ctx.fillRect(en.x + 4, en.y + 7 + bob, en.w - 8, en.h - 8);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(en.x, en.y + 3 + bob, en.w, 5);
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(en.x + 6, en.y + 5 + bob, en.w - 12, 3);
            ctx.fillStyle = '#334155'; ctx.fillRect(en.x + 7, en.y + 9 + bob, en.w - 14, en.h - 12);
            ctx.fillStyle = '#22d3ee'; ctx.fillRect(en.x + 11, en.y + 12 + bob, 10, 5);
            ctx.fillStyle = '#e0f2fe'; ctx.fillRect(en.x + 14, en.y + 13 + bob, 4, 2);
            ctx.fillStyle = '#475569'; ctx.fillRect(en.x - 3, en.y + 1 + bob, 8, 3); ctx.fillRect(en.x + en.w - 5, en.y + 1 + bob, 8, 3);
            ctx.fillStyle = '#f97316'; ctx.fillRect(en.x + 2, en.y + en.h - 2 + bob, 5, 5); ctx.fillRect(en.x + en.w - 7, en.y + en.h - 2 + bob, 5, 5);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(en.x + 3, en.y + en.h + bob, 3, 3); ctx.fillRect(en.x + en.w - 6, en.y + en.h + bob, 3, 3);
        } else if (en.type === 'jetpack') {
            const flame = 5 + Math.sin(frameCount * 0.4) * 3;
            ctx.fillStyle = '#7f1d1d'; ctx.fillRect(en.x + 2, en.y + 10, 7, 16);
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(en.x + 3, en.y + 4, 23, 8);
            ctx.fillStyle = '#1e3a8a'; ctx.fillRect(en.x + 5, en.y + 12, 21, 17);
            ctx.fillStyle = '#60a5fa'; ctx.fillRect(en.x + 8, en.y + 15, 5, 8); ctx.fillRect(en.x + 18, en.y + 15, 5, 8);
            ctx.fillStyle = '#475569'; ctx.fillRect(en.x + 1, en.y + 14, 6, 11); ctx.fillRect(en.x + 24, en.y + 14, 6, 11);
            ctx.fillStyle = '#f97316'; ctx.fillRect(en.x + 8, en.y + 29, 6, flame); ctx.fillRect(en.x + 19, en.y + 29, 6, flame);
            ctx.fillStyle = '#facc15'; ctx.fillRect(en.x + 9, en.y + 31, 4, flame - 2); ctx.fillRect(en.x + 20, en.y + 31, 4, flame - 2);
            ctx.fillStyle = '#991b1b'; ctx.fillRect(en.x + 6, en.y + 1, 19, 12);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(en.x + 8, en.y + 2, 15, 8);
            ctx.fillStyle = '#fff'; ctx.fillRect(en.x + 10, en.y + 5, 4, 3); ctx.fillRect(en.x + 18, en.y + 5, 4, 3);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(en.x + 10, en.y + 10, 12, 3);
        } else if (en.type === 'sniper') {
            ctx.fillStyle = '#0f172a'; ctx.fillRect(en.x + 2, en.y + 8, 24, 21);
            ctx.fillStyle = '#334155'; ctx.fillRect(en.x + 5, en.y + 12, 18, 14);
            ctx.fillStyle = '#64748b'; ctx.fillRect(en.x + 7, en.y + 1, 14, 14);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(en.x + 5, en.y + 1, 18, 5);
            ctx.fillStyle = '#fb7185'; ctx.fillRect(en.x + 9, en.y + 6, 4, 4); ctx.fillRect(en.x + 17, en.y + 6, 4, 4);
            ctx.fillStyle = '#111827'; ctx.fillRect(en.x + (en.vx > 0 ? 20 : -9), en.y + 14, 19, 4);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(en.x + (en.vx > 0 ? 34 : -9), en.y + 13, 4, 6);
            ctx.fillStyle = '#facc15'; ctx.fillRect(en.x + 7, en.y + 17, 3, 3);
            ctx.fillStyle = '#334155'; ctx.fillRect(en.x + 6, en.y + 27, 6, 7); ctx.fillRect(en.x + 17, en.y + 27, 6, 7);
        } else {
            const facing = en.vx >= 0 ? 1 : -1;
            ctx.fillStyle = '#0f172a'; ctx.fillRect(en.x + 1, en.y + 8, 24, 17);
            ctx.fillStyle = '#475569'; ctx.fillRect(en.x + (facing > 0 ? 5 : 6), en.y + 1, 16, 10);
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(en.x + 7, en.y + 3, 12, 3);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(en.x + (facing > 0 ? 16 : 7), en.y + 5, 5, 3);
            ctx.fillStyle = '#991b1b'; ctx.fillRect(en.x + 3, en.y + 11, 20, 12);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(en.x + 6, en.y + 12, 12, 7);
            ctx.fillStyle = '#facc15'; ctx.fillRect(en.x + 8, en.y + 14, 7, 2);
            ctx.fillStyle = '#212529'; ctx.fillRect(en.x + 4, en.y + 22, 7, 8); ctx.fillRect(en.x + 15, en.y + 22, 7, 8);
            ctx.fillStyle = '#64748b'; ctx.fillRect(en.x + (facing > 0 ? 20 : -6), en.y + 13, 8, 4);
            ctx.fillStyle = '#f97316'; ctx.fillRect(en.x + (facing > 0 ? 26 : -6), en.y + 14, 3, 2);
        }
    }
    if (activeBoss) {
        if (activeBoss.type === 'brutus') drawTruckerBoss(activeBoss);
        else if (activeBoss.type === 'hydra') drawHydraBoss(activeBoss);
        else if (activeBoss.type === 'director') drawDirectorBoss(activeBoss);
        else {
            ctx.fillStyle = activeBoss.hitFlash > 0 ? '#fff' : '#3c096c';
            ctx.fillRect(activeBoss.x, activeBoss.y, activeBoss.w, activeBoss.h);
        }
        ctx.fillStyle = '#111'; ctx.fillRect(activeBoss.x, activeBoss.y - 18, activeBoss.w, 8);
        ctx.fillStyle = '#ff4d6d'; ctx.fillRect(activeBoss.x, activeBoss.y - 18, (activeBoss.hp / activeBoss.maxHp) * activeBoss.w, 8);
    }
    for (const bul of bullets) { ctx.fillStyle = bul.color; ctx.fillRect(bul.x, bul.y, bul.w, bul.h); }
    for (const eb of enemyBullets) {
        ctx.fillStyle = eb.kind === 'echo' ? '#c4b5fd' : eb.kind === 'oil' ? '#1f2937' : eb.kind === 'wrench' ? '#cbd5e1' : eb.kind === 'harpoon' ? '#67e8f9' : '#ff4d6d';
        ctx.fillRect(eb.x, eb.y, eb.w, eb.h);
        if (eb.kind === 'echo') {
            ctx.fillStyle = '#67e8f9'; ctx.fillRect(eb.x + eb.w / 2 - 2, eb.y + 2, 4, eb.h - 4);
            ctx.fillRect(eb.x + 2, eb.y + eb.h / 2 - 2, eb.w - 4, 4);
        } else if (eb.kind === 'wrench') {
            ctx.fillStyle = '#64748b'; ctx.fillRect(eb.x + eb.w / 2 - 2, eb.y - 2, 4, eb.h + 4);
        } else if (eb.kind === 'harpoon') {
            ctx.fillStyle = '#cffafe'; ctx.fillRect(eb.x + eb.w - 4, eb.y + 2, 4, 3);
        }
    }
    const activeP = getActivePlayers();
    for (const p of activeP) {
        drawPet(p.pet, p.facing);
        if (p.pet.emoteTimer > 0) {
            ctx.fillStyle = '#fff7ed'; ctx.fillRect(p.pet.x + 5, p.pet.y - 12, 14, 11);
            ctx.fillStyle = petCatalog[selectedPet].color; ctx.font = 'bold 10px monospace';
            ctx.fillText('♥', p.pet.x + 8, p.pet.y - 3);
        }
        if (p.shieldTimer > 0) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.45 + Math.sin(frameCount * 0.24) * 0.2})`;
            ctx.lineWidth = 3; ctx.beginPath();
            ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 26 + Math.sin(frameCount * 0.2) * 2, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.save();
        if (p.invulnTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) ctx.globalAlpha = 0.55;
        if (p.id === 1) drawPixelBoy(p); else drawPixelGirl(p);
        ctx.restore();
    }
    // Dibujar al hermano volando en la Ayuda Suprema
    if (siblingAid.active && siblingAid.targetPlayer) {
        const tp = siblingAid.targetPlayer;
        const hx = tp.x + Math.cos(frameCount * 0.2) * 35;
        const hy = tp.y - 45 + Math.sin(frameCount * 0.2) * 10;
        ctx.strokeStyle = '#fee440'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(hx + 10, hy + 14, 24, 0, Math.PI * 2); ctx.stroke();
        const phrase = siblingAid.helperId === 2 ? '¡Vamos, cuchicuchi!' : '¡Cuidado, Sarita!';
        ctx.font = 'bold 12px monospace';
        const bubbleWidth = ctx.measureText(phrase).width + 18;
        ctx.fillStyle = '#fff7ed'; ctx.fillRect(hx - bubbleWidth / 2 + 10, hy - 27, bubbleWidth, 20);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.strokeRect(hx - bubbleWidth / 2 + 10, hy - 27, bubbleWidth, 20);
        ctx.fillStyle = '#172554'; ctx.fillText(phrase, hx - bubbleWidth / 2 + 19, hy - 13);
        if (siblingAid.helperId === 2) drawPixelGirl({ x: hx, y: hy, facing: 1, vx: 0, onGround: false, animFrame: 0 });
        else drawPixelBoy({ x: hx, y: hy, facing: 1, vx: 0, onGround: false, animFrame: 0 });
    }
    for (const pt of particles) { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, 4, 4); }
    ctx.restore();
    drawAtmosphere(lvl);
}
const menuFireflies = Array.from({ length: 36 }, () => ({ x: Math.random() * 800, y: Math.random() * 460, r: 2 + Math.random() * 2, s: 0.4 + Math.random() * 0.8 }));
function drawMenuHero(x, y, shirt, hair, scale = 1) {
    bgCtx.save();
    bgCtx.translate(x, y + Math.sin(frameCount * 0.06 + x) * 2);
    bgCtx.scale(scale, scale);
    bgCtx.fillStyle = 'rgba(2, 6, 23, 0.35)'; bgCtx.fillRect(-3, 41, 28, 4);
    bgCtx.fillStyle = '#f1c27d'; bgCtx.fillRect(5, 5, 14, 14);
    bgCtx.fillStyle = hair; bgCtx.fillRect(4, 2, 16, 6); bgCtx.fillRect(3, 6, 4, 5);
    bgCtx.fillStyle = '#172554'; bgCtx.fillRect(8, 11, 2, 2); bgCtx.fillRect(15, 11, 2, 2);
    bgCtx.fillStyle = shirt; bgCtx.fillRect(3, 20, 19, 13);
    bgCtx.fillStyle = '#f1c27d'; bgCtx.fillRect(0, 21, 4, 12); bgCtx.fillRect(21, 21, 4, 12);
    bgCtx.fillStyle = '#1e3a8a'; bgCtx.fillRect(5, 33, 6, 8); bgCtx.fillRect(14, 33, 6, 8);
    bgCtx.fillStyle = '#0f172a'; bgCtx.fillRect(3, 40, 9, 3); bgCtx.fillRect(13, 40, 9, 3);
    bgCtx.restore();
}

function drawMenuUFO() {
    const x = 732 + Math.sin(frameCount * 0.018) * 14;
    const y = 62 + Math.sin(frameCount * 0.026) * 6;
    const phase = frameCount % 540;
    const beamOn = phase < 180 || (phase > 300 && phase < 475);
    if (beamOn) {
        bgCtx.globalAlpha = 0.28 + Math.sin(frameCount * 0.035) * 0.08;
        bgCtx.fillStyle = '#22d3ee';
        bgCtx.beginPath();
        bgCtx.moveTo(x - 19, y + 19); bgCtx.lineTo(x + 19, y + 19);
        bgCtx.lineTo(x + 76, y + 160); bgCtx.lineTo(x - 76, y + 160);
        bgCtx.closePath(); bgCtx.fill();
        bgCtx.fillStyle = '#a5f3fc';
        bgCtx.beginPath(); bgCtx.arc(x, y + 142, 7, 0, Math.PI * 2); bgCtx.fill();
        bgCtx.globalAlpha = 1;
    }
    bgCtx.fillStyle = 'rgba(103, 232, 249, 0.15)';
    bgCtx.beginPath(); bgCtx.ellipse(x, y + 14, 59, 14, 0, 0, Math.PI * 2); bgCtx.fill();
    bgCtx.fillStyle = '#1e293b'; bgCtx.fillRect(x - 54, y + 1, 108, 21);
    bgCtx.fillStyle = '#67e8f9'; bgCtx.fillRect(x - 45, y + 3, 90, 4);
    bgCtx.fillStyle = '#94a3b8'; bgCtx.fillRect(x - 38, y - 6, 76, 17);
    bgCtx.fillStyle = '#7dd3fc'; bgCtx.fillRect(x - 24, y - 18, 48, 15);
    bgCtx.fillStyle = '#cffafe'; bgCtx.fillRect(x - 11, y - 13, 22, 6);
    for (let light = -1; light <= 1; light++) {
        bgCtx.fillStyle = Math.sin(frameCount * 0.08 + light) > 0 ? '#fef08a' : '#22d3ee';
        bgCtx.fillRect(x + light * 28 - 4, y + 10, 8, 5);
    }
    bgCtx.fillStyle = '#0f172a'; bgCtx.fillRect(x - 52, y + 19, 104, 4);
}

function drawMenuBackground() {
    if (gameStarted) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) frameCount++;
    const grad = bgCtx.createLinearGradient(0, 0, 0, 460);
    grad.addColorStop(0, '#101b3b'); grad.addColorStop(0.48, '#394b78'); grad.addColorStop(1, '#f28c62');
    bgCtx.fillStyle = grad; bgCtx.fillRect(0, 0, 800, 460);
    bgCtx.fillStyle = 'rgba(255, 236, 179, 0.1)'; bgCtx.beginPath(); bgCtx.arc(660, 86, 55, 0, Math.PI * 2); bgCtx.fill();
    bgCtx.fillStyle = '#fff1c1'; bgCtx.beginPath(); bgCtx.arc(660, 86, 27, 0, Math.PI * 2); bgCtx.fill();
    bgCtx.fillStyle = '#f8fafc';
    for (let i = 0; i < 32; i++) {
        const x = (i * 127 + frameCount * (i % 3 === 0 ? 0.12 : 0)) % 800;
        const y = 30 + (i * 61) % 205;
        const size = i % 4 === 0 && frameCount % 30 < 15 ? 3 : 1.5;
        bgCtx.globalAlpha = 0.35 + (Math.sin(frameCount * 0.04 + i) + 1) * 0.28;
        bgCtx.fillRect(x, y, size, size);
    }
    bgCtx.globalAlpha = 1;
    bgCtx.fillStyle = '#596487';
    bgCtx.beginPath(); bgCtx.moveTo(0, 354); bgCtx.lineTo(145, 210); bgCtx.lineTo(260, 354); bgCtx.lineTo(420, 188); bgCtx.lineTo(610, 354); bgCtx.lineTo(735, 230); bgCtx.lineTo(800, 306); bgCtx.lineTo(800, 390); bgCtx.lineTo(0, 390); bgCtx.fill();
    bgCtx.fillStyle = '#343b62';
    bgCtx.beginPath(); bgCtx.moveTo(0, 386); bgCtx.lineTo(210, 280); bgCtx.lineTo(360, 386); bgCtx.lineTo(560, 270); bgCtx.lineTo(800, 395); bgCtx.lineTo(800, 430); bgCtx.lineTo(0, 430); bgCtx.fill();
    bgCtx.fillStyle = '#202b45';
    for (let i = 0; i < 14; i++) {
        const x = i * 64;
        const h = 36 + (i * 17) % 52;
        bgCtx.fillRect(x, 391 - h, 47, h);
        bgCtx.fillStyle = '#ffd166';
        for (let row = 0; row < 3; row++) bgCtx.fillRect(x + 8 + row % 2 * 17, 398 - h + row * 14, 4, 5);
        bgCtx.fillStyle = '#202b45';
    }
    bgCtx.fillStyle = '#173b45'; bgCtx.fillRect(0, 418, 800, 42);
    bgCtx.fillStyle = '#245b52'; bgCtx.fillRect(0, 424, 800, 36);
    bgCtx.fillStyle = '#174238';
    for (let i = 0; i < 18; i++) {
        const x = i * 52 + 6;
        const sway = Math.sin(frameCount * 0.045 + i) * 2;
        bgCtx.fillRect(x + 12, 380 + (i % 3) * 8, 5, 44);
        bgCtx.fillRect(x + sway, 374 + (i % 3) * 8, 29, 12);
        bgCtx.fillRect(x + 5 + sway, 363 + (i % 3) * 8, 20, 12);
    }
    bgCtx.fillStyle = 'rgba(255, 233, 150, 0.6)';
    for (let i = 0; i < 12; i++) {
        const x = (i * 73 + frameCount * 0.35) % 800;
        const y = 350 + (i * 19) % 80;
        if (frameCount % 70 < 48) bgCtx.fillRect(x, y, 3, 3);
    }
    drawMenuHero(94, 363, '#38bdf8', '#59361c', 1.05);
    drawMenuHero(674, 371, '#fb7185', '#452b1a', 0.8);
    bgCtx.fillStyle = '#334155'; bgCtx.fillRect(704, 390, 22, 14);
    bgCtx.fillStyle = '#67e8f9'; bgCtx.fillRect(700, 385, 8, 7); bgCtx.fillRect(721, 385, 8, 7);
    bgCtx.fillStyle = '#facc15'; bgCtx.fillRect(706, 395, 4, 3);
    for (let i = 0; i < menuFireflies.length; i++) {
        const mote = menuFireflies[i];
        if (!reduceMotion) {
            mote.y -= mote.s * 0.4;
            if (mote.y < 300) { mote.y = 460; mote.x = Math.random() * 800; }
        }
        bgCtx.fillStyle = i % 3 === 0 ? '#a5f3fc' : '#fde68a';
        bgCtx.globalAlpha = 0.15 + (Math.sin(frameCount * 0.08 + i) + 1) * 0.32;
        bgCtx.fillRect(mote.x, mote.y, mote.r, mote.r);
    }
    bgCtx.globalAlpha = 1;
    drawMenuUFO();
}
function loop() { drawMenuBackground(); update(); draw(); requestAnimationFrame(loop); }
loop();
