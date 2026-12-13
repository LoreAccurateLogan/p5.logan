let logo;
let deleteIcon;
let duplicateIcon;

let canvas;

// Let frames be a table of all frame objects that contain drawing info
let frames = []; 
let frame;

let currentFrame = 0;

let savedFrames = [];

// Drawing Options
let brushSize = 20;
let brushShape = "circle";
let brushColor = 255;

let isAnimationStopped = true;

let frameRateInput;
let animationFrameRate = 4;

let canDraw = true;



let isSaving = false;
let savingPause = false;

async function setup() {
  canvas = createCanvas(960, 540);
  canvas.parent("sketch-holder");
  logo = await loadImage("assets/GoStudioLogo.png");
  duplicateIcon = await loadImage("assets/DuplicateIcon.png");
  deleteIcon = await loadImage("assets/DeleteIcon.png");
  // Help blind or low-vision users understand your sketch
  describe("A 400 by 400 pixel gray canvas.");
  
  noStroke()

  // Create a starting frame
  let newFrame = {
    strokes: []
  };
  frames.push(newFrame)

  drawFrameRateInput();
}

function draw() {
  background(40);

  fill(50);
  drawUI();
  
  fill(255)
  noStroke()
  
  // Just a variable to simplify the code a bit (less long lines)
  let currentStroke = frames[currentFrame].strokes

  // Iterate through the current strokes and draw each shape stored in that array
  push();
  
  for (i in currentStroke) {
    // Draw every shape saved to the strokes array
    switch (brushShape)
    {
      case "circle":
        fill(currentStroke[i].color);
        circle(currentStroke[i].x, currentStroke[i].y, currentStroke[i].size);
        print("Got here")
        break;
      case "square":
        fill(currentStroke[i].color);
        square(currentStroke[i].x, currentStroke[i].y, currentStroke[i].size);
        break;
    }
  }
  pop();

  animationFrameRate = Number(frameRateInput.value());
  if (isAnimationStopped == false) {
    frameRate(animationFrameRate)
    if (currentFrame + 1 > frames.length - 1) {
      currentFrame = 0
    } else {
      currentFrame += 1;
    }
  } else {
    // Frame rate stuff
    frameRate(60);
  }

  if (isSaving && !savingPause) {
    saveSystem()
  }
}

// The actual drawing functionality
function mouseDragged() {
  // Set drawing to false if within UI frame
  if (mouseX > 200 && mouseX < 750) {
    if (mouseY > 450) {
      canDraw = false;
    }
    else {
    canDraw = true;
    } 
  }
  if (!canDraw) return;
  let newStroke = {
    x: mouseX,
    y: mouseY,
    size: brushSize,
    color: brushColor
  }
  
  frames[currentFrame].strokes.push(newStroke);
}

async function mouseClicked() {
  // Part of saving system
  if (savingPause) {
    if (currentFrame + 1 > frames.length - 1) {
      isSaving = false;
      currentFrame = 0;
      savingPause = false;
      return;
    }
    currentFrame += 1;
    savingPause = false;
  }
  
  // Play / Stop button
  if (mouseX > 840 && mouseX < 940) {
    if (mouseY > 430 && mouseY < 520) {
      if (isAnimationStopped) {
        isAnimationStopped = false
      } else {
        isAnimationStopped = true
      }
    }
  }

  // Add frame button
  if (mouseX > 470 && mouseX < 490) {
    if (mouseY > 450 && mouseY < 470) {
      let newFrame = {
        strokes: []
      };
      frames.push(newFrame);
      currentFrame += 1;
    }
  }

  // Previous Frame
  if (mouseX > 425 && mouseX < 440) {
    if (mouseY > 515 && mouseY < 530) {
      if (currentFrame - 1 < 0) return;
      currentFrame -= 1;
    }
  }

  // Next Frame
  if (mouseX > 518 && mouseX < 530) {
    if (mouseY > 515 && mouseY < 530) {
      // Make the counter stop at the last frame and not go over
      if (currentFrame + 1 > frames.length - 1) return;
      currentFrame += 1;
    }
  }

  // Save button
  if (mouseX > 849 && mouseX  < 960) {
    if (mouseY > 16 && mouseY < 40) {
      isSaving = true;
      currentFrame = 0;
    }
  }

  // Duplicate Button
  if (mouseX > 546 && mouseX < 570) {
    if (mouseY > 473 && mouseY < 500) {
      frames.push(frames[currentFrame])
      currentFrame += 1;
    }
  }

  // Delete Button
  if (mouseX > 575 && mouseX < 600) {
    if (mouseY > 483 && mouseY < 500) {
      //if (frames.length - 1 <= 0) {
      //  return
      //}
      if (currentFrame == 0) {
        let newFrame = {
          strokes: []
        };
        frames.push(newFrame);
        frames.shift();
        currentFrame = 0;
      } 
      else
      {
        frames.splice(currentFrame, 1)
        currentFrame -= 1;
      }
      
    }
  }

  // Color: White
  if (mouseX > 220 && mouseX < 260) {
    if (mouseY > 480 && mouseY < 520) {
      brushColor = 255
    }
  }

  // Color: Black
  if (mouseX > 270 && mouseX < 310) {
    if (mouseY > 480 && mouseY < 520) {
      brushColor = 0
    }
  }

  // Erase
  if (mouseX > 320 && mouseX < 360) {
    if (mouseY > 480 && mouseY < 520) {
      brushColor = 40
    }
  }
}

function drawUI(){
  // Logo
  image(logo, 10, -10, 100, 100);
  if (savingPause) {
    push();
    textSize(50)
    text("CLICK TO CONTINUE", width/4, 50)
    pop();
  }
  if (isSaving) {
    frameRateInput.position(-1000, -1000)
    return;
  } 
  // Timeline
  drawTimeline()
  drawStartStopButton()
  drawSaveButton();
  drawDuplicateButton()
  drawDeleteButton()
  drawColorButtons()
  frameRateInput.position(670,500);
  text("Frame Rate", 655, 490)
}

function drawTimeline(){
  rect(200, 450, 580, 540);

  push();
  translate(0,25)
  fill(255);
  textAlign(CENTER);
  push();
  textSize(25);
  text("+", 480, 450);
  pop();
  text("CURRENT FRAME", 480, 470);
  text(">", 525, 500);
  text("<", 435, 500);
  text(currentFrame, 480, 500);
  pop();
}

function drawStartStopButton(){
  fill(255);
  circle(885, 475, 90)
  if (isAnimationStopped){
    // Play button
    push();
    fill(0);
    translate(875,455)
    
    triangle(0,0,30,20,0,40)
    pop();
    
  } 
  else
  {
    // Stop button
    push();
    fill(0);
    translate(865,455)
    square(0,0,40)
    pop();
  }
}

function drawFrameRateInput() {
  push()
  frameRateInput = createInput(animationFrameRate)
  frameRateInput.size(30,30)
  frameRateInput.position(670,500);
  pop()
}

function drawSaveButton() {
  push()
  fill(50);
  rect(850, 12, 875, 32)
  fill(255)
  textSize(20)
  text("SAVE", 885, 35)
  pop()
}

function drawDuplicateButton() {
  push();
  rectMode(CENTER)
  image(duplicateIcon, 545, 475, 30, 30)

  pop();
  
}

function drawDeleteButton () {
  push();
  rectMode(CENTER);
  image(deleteIcon, 575, 475, 30, 30)
  pop();
}

function drawColorButtons () {
  push();
  rectMode(CENTER);
  fill(255);
  square(240, 500, 40)
  fill(0);
  square(290, 500, 40)
  stroke(255);
  strokeWeight(3)
  noFill()
  square(340, 500, 37)
  pop();
}

function saveSystem() {
  save(canvas, "ExportedFrame" + currentFrame)
  savingPause = true;
}