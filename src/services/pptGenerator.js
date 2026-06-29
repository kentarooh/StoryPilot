const PptxGenJS = require('pptxgenjs');

const SECTION_COLORS = {
  Problem: { bg: 'C0392B', text: 'FFFFFF' },
  Solution: { bg: '2980B9', text: 'FFFFFF' },
  Value: { bg: '27AE60', text: 'FFFFFF' },
  Background: { bg: '8E44AD', text: 'FFFFFF' },
  Challenge: { bg: 'E67E22', text: 'FFFFFF' },
  Action: { bg: '2980B9', text: 'FFFFFF' },
  Result: { bg: '27AE60', text: 'FFFFFF' },
  Trend: { bg: '2C3E50', text: 'FFFFFF' },
  Insight: { bg: '16A085', text: 'FFFFFF' },
  Future: { bg: '8E44AD', text: 'FFFFFF' },
  default: { bg: '2C3E50', text: 'FFFFFF' }
};

const BRAND_COLOR = 'FF6B35';

function addCoverSlide(pptx, slide, data) {
  slide.background = { color: '1A1A2E' };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.08,
    fill: { color: BRAND_COLOR }
  });

  slide.addText('StoryPilot', {
    x: 0.5, y: 0.3, w: 9,
    fontSize: 11, color: BRAND_COLOR, bold: true,
    fontFace: 'Arial'
  });

  slide.addText(data.title, {
    x: 0.5, y: 1.8, w: 9,
    fontSize: 36, color: 'FFFFFF', bold: true,
    fontFace: 'Arial', align: 'center'
  });

  if (data.subtitle) {
    slide.addText(data.subtitle, {
      x: 0.5, y: 3.2, w: 9,
      fontSize: 18, color: 'AAAAAA',
      fontFace: 'Arial', align: 'center'
    });
  }

  slide.addShape(pptx.ShapeType.rect, {
    x: 3.5, y: 4.2, w: 3, h: 0.04,
    fill: { color: BRAND_COLOR }
  });
}

function addSectionSlide(pptx, slide, data) {
  const colors = SECTION_COLORS[data.section] || SECTION_COLORS.default;

  slide.background = { color: colors.bg };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 0.15, h: '100%',
    fill: { color: 'FFFFFF', transparency: 80 }
  });

  slide.addText(data.section || '', {
    x: 0.5, y: 1.5, w: 9,
    fontSize: 14, color: colors.text, bold: false,
    fontFace: 'Arial', align: 'center',
    charSpacing: 6
  });

  slide.addText(data.title, {
    x: 0.5, y: 2.2, w: 9,
    fontSize: 32, color: colors.text, bold: true,
    fontFace: 'Arial', align: 'center'
  });

  if (data.summary) {
    slide.addText(data.summary, {
      x: 1, y: 3.5, w: 8,
      fontSize: 16, color: colors.text,
      fontFace: 'Arial', align: 'center',
      italic: true
    });
  }
}

function addContentSlide(pptx, slide, data) {
  slide.background = { color: 'FAFAFA' };

  const colors = SECTION_COLORS[data.section] || SECTION_COLORS.default;

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.06,
    fill: { color: colors.bg }
  });

  if (data.section) {
    slide.addText(data.section.toUpperCase(), {
      x: 0.4, y: 0.18, w: 3,
      fontSize: 9, color: colors.bg, bold: true,
      fontFace: 'Arial', charSpacing: 3
    });
  }

  slide.addText(data.title, {
    x: 0.4, y: 0.5, w: 9.2,
    fontSize: 24, color: '1A1A2E', bold: true,
    fontFace: 'Arial'
  });

  slide.addShape(pptx.ShapeType.rect, {
    x: 0.4, y: 1.05, w: 0.04, h: 0.3,
    fill: { color: BRAND_COLOR }
  });

  if (data.bullets && data.bullets.length > 0) {
    const bulletItems = data.bullets.map(b => ({
      text: b,
      options: { bullet: { type: 'number' }, paraSpaceAfter: 8 }
    }));

    slide.addText(bulletItems, {
      x: 0.6, y: 1.3, w: 9, h: 3.5,
      fontSize: 16, color: '333333',
      fontFace: 'Arial', valign: 'top',
      lineSpacingMultiple: 1.4
    });
  }

  if (data.body) {
    slide.addText(data.body, {
      x: 0.6, y: 1.3, w: 9, h: 3.5,
      fontSize: 15, color: '444444',
      fontFace: 'Arial', valign: 'top',
      lineSpacingMultiple: 1.5
    });
  }
}

function addEndSlide(pptx, slide) {
  slide.background = { color: '1A1A2E' };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: '100%', h: 0.08,
    fill: { color: BRAND_COLOR }
  });

  slide.addText('Thank You', {
    x: 0.5, y: 1.8, w: 9,
    fontSize: 40, color: 'FFFFFF', bold: true,
    fontFace: 'Arial', align: 'center'
  });

  slide.addText('Powered by StoryPilot', {
    x: 0.5, y: 3.5, w: 9,
    fontSize: 13, color: BRAND_COLOR,
    fontFace: 'Arial', align: 'center'
  });
}

async function generatePPT(storyStructure, outputPath) {
  const pptx = new PptxGenJS();

  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'StoryPilot';
  pptx.title = storyStructure.title;

  for (const slideData of storyStructure.slides) {
    const slide = pptx.addSlide();

    switch (slideData.type) {
      case 'cover':
        addCoverSlide(pptx, slide, slideData);
        break;
      case 'section':
        addSectionSlide(pptx, slide, slideData);
        break;
      case 'content':
        addContentSlide(pptx, slide, slideData);
        break;
      case 'end':
        addEndSlide(pptx, slide);
        break;
      default:
        addContentSlide(pptx, slide, slideData);
    }
  }

  const lastSlide = pptx.addSlide();
  addEndSlide(pptx, lastSlide);

  await pptx.writeFile({ fileName: outputPath });
  return outputPath;
}

module.exports = { generatePPT };
