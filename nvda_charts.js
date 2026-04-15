// NVIDIA NVDA Canvas Charts Library
// Pure Canvas API, zero CDN dependency
(function() {
  window.NVDACharts = {
    // Color palette
    colors: ['#E53935','#43A047','#1E88E5','#FB8C00','#8E24AA','#00ACC1','#F4511E','#5E35B1','#3949AB','#00897B'],
    colorIndex: 0,
    getColor: function() { return this.colors[this.colorIndex++ % this.colors.length]; },
    resetColors: function() { this.colorIndex = 0; },

    // Shared tooltip state
    tooltip: { visible: false, x: 0, y: 0, text: '', w: 0, h: 0 },

    // Format helpers
    fmt: function(v) {
      if (v >= 1e12) return (v/1e12).toFixed(2)+'T';
      if (v >= 1e11) return (v/1e11).toFixed(1)+'00B';
      if (v >= 1e9) return (v/1e9).toFixed(1)+'B';
      if (v >= 1e6) return (v/1e6).toFixed(1)+'M';
      return v.toFixed(1);
    },
    fmtPct: function(v) { return v.toFixed(1)+'%'; },
    fmtEPS: function(v) { return '$'+v.toFixed(2); },

    // ── Bar Chart ──────────────────────────────────────────
    bar: function(canvasId, data, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height || 320) * 2;
      ctx.scale(1,1);

      var pl=64, pr=24, pt=32, pb=56;
      var ch = H - pt - pb, cw = W - pl - pr;
      var maxV = Math.max(...data.map(function(d){return d.v;})) * 1.12;
      var barW = cw / data.length * 0.65;
      var gap = cw / data.length * 0.35;

      // Y grid lines
      ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 1;
      for (var i=0;i<=4;i++){
        var y = pt + ch * i/4;
        ctx.beginPath(); ctx.moveTo(pl,y); ctx.lineTo(pl+cw,y); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='bold 20px system-ui'; ctx.textAlign='right';
        ctx.fillText(this.fmt(maxV*(4-i)/4), pl-8, y+7);
      }

      // Bars
      this.resetColors();
      data.forEach(function(d, i){
        var barH = (d.v/maxV)*ch;
        var bx = pl + i*(barW+gap) + gap/2;
        var by = pt + ch - barH;
        var color = d.color || NVDACharts.getColor();
        // Gradient
        var grad = ctx.createLinearGradient(bx, by, bx, by+barH);
        grad.addColorStop(0, color); grad.addColorStop(1, color+'88');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.roundRect(bx, by, barW, barH, [8,8,0,0]); ctx.fill();
        // Value label
        ctx.fillStyle='#333'; ctx.font='bold 18px system-ui'; ctx.textAlign='center';
        ctx.fillText(this.fmt(d.v), bx+barW/2, by-10);
        // X label
        ctx.fillStyle='#666'; ctx.font='22px system-ui'; ctx.textAlign='center';
        ctx.fillText(d.l, bx+barW/2, pt+ch+32);
      }.bind(this));

      // Title
      if (opts.title) {
        ctx.fillStyle='#1a1a2e'; ctx.font='bold 26px system-ui'; ctx.textAlign='left';
        ctx.fillText(opts.title, pl, 26);
      }
    },

    // ── Multi Bar (grouped) ────────────────────────────────
    multiBar: function(canvasId, datasets, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height || 360) * 2;
      ctx.scale(1,1);

      var pl=64, pr=24, pt=32, pb=56;
      var ch = H-pt-pb, cw = W-pl-pr;
      var allVals = datasets.flatMap(function(ds){return ds.data.map(function(d){return d.v;});});
      var maxV = Math.max(...allVals)*1.12;
      var n = datasets.length, m = datasets[0].data.length;
      var grpW = cw/m, bw = grpW*0.7/n, gap = grpW*0.3;

      ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
      for(var i=0;i<=4;i++){
        var y = pt+ch*i/4;
        ctx.beginPath(); ctx.moveTo(pl,y); ctx.lineTo(pl+cw,y); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='bold 20px system-ui'; ctx.textAlign='right';
        ctx.fillText(this.fmt(maxV*(4-i)/4), pl-8, y+7);
      }

      datasets.forEach(function(ds, gi){
        ds.data.forEach(function(d, i){
          var barH = (d.v/maxV)*ch;
          var bx = pl + gap/2 + i*grpW + gi*bw;
          var by = pt+ch-barH;
          ctx.fillStyle = ds.color || this.getColor();
          ctx.beginPath(); ctx.roundRect(bx, by, bw-2, barH, [4,4,0,0]); ctx.fill();
          ctx.fillStyle='#333'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
          ctx.fillText(this.fmt(d.v), bx+bw/2-1, by-8);
        }.bind(this));
      }.bind(this));

      // X labels
      datasets[0].data.forEach(function(d,i){
        ctx.fillStyle='#666'; ctx.font='22px system-ui'; ctx.textAlign='center';
        ctx.fillText(d.l, pl+gap/2+i*grpW+bw*n/2, pt+ch+32);
      });

      // Legend
      var lx = pl, lh = 28;
      datasets.forEach(function(ds,i){
        ctx.fillStyle=ds.color||'#333'; ctx.fillRect(lx, pt-4, 24, 16);
        ctx.fillStyle='#555'; ctx.font='22px system-ui'; ctx.textAlign='left';
        ctx.fillText(ds.label, lx+32, pt+10);
        lx += ctx.measureText(ds.label).width + 52;
      });

      if(opts.title){ctx.fillStyle='#1a1a2e';ctx.font='bold 26px system-ui';ctx.textAlign='left';ctx.fillText(opts.title,pl,24);}
    },

    // ── Line Chart ─────────────────────────────────────────
    line: function(canvasId, datasets, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||340)*2;
      ctx.scale(1,1);
      var pl=64,pr=24,pt=32,pb=56;
      var ch=H-pt-pb, cw=W-pl-pr;
      var allVals = datasets.flatMap(function(ds){return ds.data.map(function(d){return d.v;});});
      var maxV = Math.max(...allVals)*1.15, minV = Math.min(...allVals)*0.85;
      var range = maxV-minV || 1;

      ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
      for(var i=0;i<=4;i++){
        var y=pt+ch*i/4;
        ctx.beginPath(); ctx.moveTo(pl,y); ctx.lineTo(pl+cw,y); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='bold 20px system-ui'; ctx.textAlign='right';
        ctx.fillText(this.fmt(maxV-(maxV-minV)*i/4), pl-8, y+7);
      }

      var self = this;
      datasets.forEach(function(ds, gi){
        var pts = ds.data.map(function(d,i){
          return {x: pl + i*(cw/(ds.data.length-1||1)), y: pt+ch-(d.v-minV)/range*ch, v:d.v, l:d.l};
        });
        // Fill
        ctx.beginPath();
        pts.forEach(function(p,i){ i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); });
        ctx.lineTo(pts[pts.length-1].x, pt+ch);
        ctx.lineTo(pts[0].x, pt+ch);
        ctx.closePath();
        var grad = ctx.createLinearGradient(0,pt,0,pt+ch);
        grad.addColorStop(0, ds.color+'55'); grad.addColorStop(1, ds.color+'00');
        ctx.fillStyle = grad; ctx.fill();
        // Line
        ctx.beginPath();
        pts.forEach(function(p,i){ i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y); });
        ctx.strokeStyle=ds.color; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.stroke();
        // Dots
        pts.forEach(function(p){
          ctx.beginPath(); ctx.arc(p.x,p.y,8,0,Math.PI*2); ctx.fillStyle=ds.color; ctx.fill();
          ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
        });
        // Labels
        ctx.fillStyle='#666'; ctx.font='22px system-ui'; ctx.textAlign='center';
        ctx.fillText(ds.label, pl+cw/2, pt+ch+52);
      });

      // X labels
      if(datasets[0]){
        var step = Math.max(1, Math.floor(datasets[0].data.length/6));
        datasets[0].data.forEach(function(d,i){
          if(i%step===0){
            ctx.fillStyle='#888'; ctx.font='20px system-ui'; ctx.textAlign='center';
            ctx.fillText(d.l, pl+i*(cw/(datasets[0].data.length-1||1)), pt+ch+24);
          }
        });
      }

      if(opts.title){ctx.fillStyle='#1a1a2e';ctx.font='bold 26px system-ui';ctx.textAlign='left';ctx.fillText(opts.title,pl,24);}
    },

    // ── Pie / Donut Chart ──────────────────────────────────
    pie: function(canvasId, data, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||300)*2;
      ctx.scale(1,1);
      var cx = W/2, cy = H/2 + 20;
      var r = Math.min(W, H)/2 - 40;
      var total = data.reduce(function(s,d){return s+d.v;},0);
      var angle = -Math.PI/2;

      this.resetColors();
      data.forEach(function(d){
        var sa = angle, ea = angle + d.v/total*Math.PI*2;
        ctx.beginPath(); ctx.moveTo(cx,cy);
        ctx.arc(cx,cy, r, sa, ea);
        ctx.closePath();
        ctx.fillStyle = d.color || this.getColor(); ctx.fill();
        // Donut hole
        if(opts.donut){
          ctx.beginPath(); ctx.arc(cx,cy,r*0.55,0,Math.PI*2);
          ctx.fillStyle='#fff'; ctx.fill();
        }
        // Label
        var ma = (sa+ea)/2;
        var lx = cx + Math.cos(ma)*(r+30), ly = cy + Math.sin(ma)*(r+30);
        ctx.fillStyle='#333'; ctx.font='bold 20px system-ui'; ctx.textAlign=Math.cos(ma)>0?'left':'right';
        ctx.fillText(d.l+' '+this.fmtPct(d.v/total*100), lx, ly+7);
        angle = ea;
      }.bind(this));

      // Center text
      if(opts.donut){
        ctx.fillStyle='#1a1a2e'; ctx.font='bold 30px system-ui'; ctx.textAlign='center';
        ctx.fillText(this.fmt(total), cx, cy-8);
        ctx.font='22px system-ui'; ctx.fillStyle='#666';
        ctx.fillText('Total', cx, cy+20);
      }
      if(opts.title){ctx.fillStyle='#1a1a2e';ctx.font='bold 26px system-ui';ctx.textAlign='left';ctx.fillText(opts.title,24,30);}
    },

    // ── Radar Chart ────────────────────────────────────────
    radar: function(canvasId, datasets, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||320)*2;
      ctx.scale(1,1);
      var cx=W/2, cy=H/2, r=Math.min(W,H)/2-60;
      var labels = datasets[0].data.map(function(d){return d.l;});
      var n=labels.length, step=Math.PI*2/n;

      // Grid
      for(var g=1;g<=5;g++){
        ctx.beginPath();
        for(var i=0;i<=n;i++){
          var a=(i%n)*step-Math.PI/2;
          var rr=r*g/5;
          i===0?ctx.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);
        }
        ctx.strokeStyle='#e0e0e0'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle='#aaa'; ctx.font='18px system-ui'; ctx.textAlign='center';
        ctx.fillText((g*20)+'%', cx, cy-r*g/5+8);
      }
      // Axes
      for(var i=0;i<n;i++){
        var a=i*step-Math.PI/2;
        ctx.beginPath(); ctx.moveTo(cx,cy);
        ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
        ctx.strokeStyle='#ddd'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle='#555'; ctx.font='bold 22px system-ui'; ctx.textAlign='center';
        var tx=cx+Math.cos(a)*(r+36), ty=cy+Math.sin(a)*(r+36);
        ctx.fillText(labels[i], tx, ty+7);
      }

      // Data polygons
      this.resetColors();
      datasets.forEach(function(ds){
        ctx.beginPath();
        ds.data.forEach(function(d,i){
          var a=i*step-Math.PI/2;
          var rr=r*d.v/100;
          i===0?ctx.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);
        });
        ctx.closePath();
        ctx.fillStyle=ds.color+'33'; ctx.fill();
        ctx.strokeStyle=ds.color; ctx.lineWidth=3; ctx.stroke();
      }.bind(this));

      // Legend
      var lx=24, ly=24;
      datasets.forEach(function(ds){
        ctx.fillStyle=ds.color; ctx.fillRect(lx,ly-14,28,18);
        ctx.fillStyle='#333'; ctx.font='22px system-ui'; ctx.textAlign='left';
        ctx.fillText(ds.label, lx+38, ly+2);
        lx += ctx.measureText(ds.label).width+60;
      });
    },

    // ── Gauge Chart ────────────────────────────────────────
    gauge: function(canvasId, value, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||200)*2;
      ctx.scale(1,1);
      var cx=W/2, cy=H-40, r=Math.min(W,H)/2-48;
      var sa=-Math.PI*0.75, ea=Math.PI*0.75;
      var range=ea-sa, val=sa+range*Math.min(Math.max(value,0),100)/100;

      // Track
      ctx.beginPath(); ctx.arc(cx,cy,r,sa,ea);
      ctx.strokeStyle='#e8e8e8'; ctx.lineWidth=32; ctx.lineCap='round'; ctx.stroke();
      // Value arc
      var color=value>70?'#E53935':value>40?'#FB8C00':'#43A047';
      ctx.beginPath(); ctx.arc(cx,cy,r,sa,val);
      ctx.strokeStyle=color; ctx.lineWidth=32; ctx.lineCap='round'; ctx.stroke();
      // Center value
      ctx.fillStyle='#1a1a2e'; ctx.font='bold 56px system-ui'; ctx.textAlign='center';
      ctx.fillText(value.toFixed(1)+'%', cx, cy+16);
      if(opts.label){ctx.font='22px system-ui'; ctx.fillStyle='#888';ctx.fillText(opts.label,cx,cy+52);}
    },

    // ── Scatter Plot ───────────────────────────────────────
    scatter: function(canvasId, datasets, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||320)*2;
      ctx.scale(1,1);
      var pl=72,pr=24,pt=32,pb=56;
      var ch=H-pt-pb, cw=W-pl-pr;
      var allX=[],allY=[];
      datasets.forEach(function(ds){ds.data.forEach(function(d){allX.push(d.x);allY.push(d.y);});});
      var xMax=Math.max(...allX)*1.15,xMin=Math.min(...allX)*0.85;
      var yMax=Math.max(...allY)*1.15,yMin=Math.min(...allY)*0.85;

      ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
      for(var i=0;i<=4;i++){
        var y=pt+ch*i/4;
        ctx.beginPath(); ctx.moveTo(pl,y); ctx.lineTo(pl+cw,y); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='bold 20px system-ui'; ctx.textAlign='right';
        ctx.fillText((yMax-(yMax-yMin)*i/4).toFixed(0), pl-8, y+7);
        var x=pl+cw*i/4;
        ctx.beginPath(); ctx.moveTo(x,pt); ctx.lineTo(x,pt+ch); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='20px system-ui'; ctx.textAlign='center';
        ctx.fillText((xMin+(xMax-xMin)*i/4).toFixed(0), x, pt+ch+24);
      }

      this.resetColors();
      datasets.forEach(function(ds){
        ds.data.forEach(function(d){
          var px=pl+(d.x-xMin)/(xMax-xMin)*cw;
          var py=pt+ch-(d.y-yMin)/(yMax-yMin)*ch;
          var rr=d.r||14;
          ctx.beginPath(); ctx.arc(px,py,rr,0,Math.PI*2);
          ctx.fillStyle=ds.color+'bb'; ctx.fill();
          ctx.strokeStyle=ds.color; ctx.lineWidth=3; ctx.stroke();
          ctx.fillStyle='#fff'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
          ctx.fillText(d.l, px, py+6);
        });
      }.bind(this));

      // Legend
      var lx=pl, ly=20;
      datasets.forEach(function(ds){
        ctx.beginPath(); ctx.arc(lx+8,ly,8,0,Math.PI*2); ctx.fillStyle=ds.color; ctx.fill();
        ctx.fillStyle='#333'; ctx.font='22px system-ui'; ctx.textAlign='left';
        ctx.fillText(ds.label, lx+24, ly+7);
        lx += ctx.measureText(ds.label).width+52;
      });
    },

    // ── Heatmap ────────────────────────────────────────────
    heatmap: function(canvasId, data, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||240)*2;
      ctx.scale(1,1);
      var cols=opts.cols||5, rows=opts.rows||4;
      var cw=W/cols, ch=H/rows;
      data.forEach(function(d,i){
        var col=i%cols, row=Math.floor(i/cols);
        var intensity=Math.min(d.v/100,1);
        var r=Math.round(229*(1-intensity)+255*intensity);
        var g=Math.round(53*(1-intensity)+57*intensity);
        var b=Math.round(53*(1-intensity)+71*intensity);
        ctx.fillStyle='rgb('+r+','+g+','+b+')';
        ctx.fillRect(col*cw+2,row*ch+2,cw-4,ch-4);
        ctx.fillStyle='#fff'; ctx.font='bold 22px system-ui'; ctx.textAlign='center';
        ctx.fillText(d.l, col*cw+cw/2, row*ch+ch/2-6);
        ctx.font='20px system-ui';
        ctx.fillText((d.v||0).toFixed(1)+'%', col*cw+cw/2, row*ch+ch/2+18);
      });
      if(opts.title){ctx.fillStyle='#1a1a2e';ctx.font='bold 26px system-ui';ctx.textAlign='left';ctx.fillText(opts.title,24,30);}
    },

    // ── Waterfall ──────────────────────────────────────────
    waterfall: function(canvasId, data, opts) {
      opts = opts || {};
      var cvs = document.getElementById(canvasId);
      if (!cvs) return;
      var ctx = cvs.getContext('2d');
      var W = cvs.width = cvs.offsetWidth * 2;
      var H = cvs.height = (opts.height||320)*2;
      ctx.scale(1,1);
      var pl=64,pr=24,pt=32,pb=56;
      var ch=H-pt-pb, cw=W-pl-pr;
      var maxV=Math.max(...data.map(function(d){return d.v>=0?d.v:d.total;}))*1.12;
      var bw=cw/data.length*0.6, gap=cw/data.length*0.4;
      var running=0;

      ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
      for(var i=0;i<=4;i++){
        var y=pt+ch*i/4;
        ctx.beginPath(); ctx.moveTo(pl,y); ctx.lineTo(pl+cw,y); ctx.stroke();
        ctx.fillStyle='#999'; ctx.font='bold 20px system-ui'; ctx.textAlign='right';
        ctx.fillText((maxV*(4-i)/1e9).toFixed(0)+'B', pl-8, y+7);
      }

      data.forEach(function(d,i){
        var isTotal=d.type==='total', isNeg=d.type==='neg';
        var h=isTotal?d.total:Math.abs(d.v);
        var by=pt+ch-(isNeg?0:(d.v<0?0:h));
        by=pt+ch-h;
        ctx.fillStyle=isNeg?'#E53935':isTotal?'#1E88E5':'#43A047';
        ctx.beginPath(); ctx.roundRect(pl+i*(bw+gap)+gap/2, by, bw, h, [4,4,0,0]); ctx.fill();
        ctx.fillStyle='#333'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
        ctx.fillText((d.v/1e9).toFixed(1)+'B', pl+i*(bw+gap)+gap/2+bw/2, by-10);
        ctx.fillStyle='#666'; ctx.font='20px system-ui';
        ctx.fillText(d.l, pl+i*(bw+gap)+gap/2+bw/2, pt+ch+28);
        if(!isTotal && !isNeg) running+=d.v;
      });
      if(opts.title){ctx.fillStyle='#1a1a2e';ctx.font='bold 26px system-ui';ctx.textAlign='left';ctx.fillText(opts.title,pl,24);}
    }
  };
})();
