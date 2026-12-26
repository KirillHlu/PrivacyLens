import argparse
from pathlib import Path
from ultralytics import YOLO
import json
if __name__=='__main__':
    p=argparse.ArgumentParser(description='PrivacyLens local detector')
    p.add_argument('source');p.add_argument('--weights',default=str(Path(__file__).with_name('PrivacyLens_v2.pt')));p.add_argument('--conf',type=float);p.add_argument('--device',default='cpu');p.add_argument('--output',default='predictions')
    args=p.parse_args();w=Path(args.weights);assert w.is_file(),w
    cfg=w.with_name('threshold.json');threshold=args.conf if args.conf is not None else (json.loads(cfg.read_text())['confidence'] if cfg.exists() else 0.2)
    detector=YOLO(str(w));dest=Path(args.output);dest.mkdir(exist_ok=True,parents=True)
    for i,result in enumerate(detector.predict(args.source,conf=threshold,device=args.device,imgsz=640,stream=True,verbose=False,iou=.7)):
        name=f'{i:05d}_'+Path(result.path).stem
        result.save(filename=str(dest/(name+'.jpg')));(dest/(name+'.json')).write_text(result.to_json(),encoding='utf-8');print(name,len(result.boxes))