import os
import pandas as pd
from datetime import datetime
from typing import Dict, Optional


class DispatchService:
    def __init__(self, dispatch_file: str = '派单记录.xlsx'):
        self.dispatch_file = dispatch_file
        self.columns = [
            '派单编号', '客户名称', '客户标识', '客户属性',
            '派单原因', '责任单位', '客户经理', '派单日期', '反馈商机'
        ]
        self._init_file()
    
    def _init_file(self):
        if not os.path.exists(self.dispatch_file):
            df = pd.DataFrame(columns=self.columns)
            df.to_excel(self.dispatch_file, index=False)
    
    def _generate_dispatch_id(self) -> str:
        today = datetime.now().strftime('%Y%m%d')
        
        if os.path.exists(self.dispatch_file):
            df = pd.read_excel(self.dispatch_file)
            today_records = df[df['派单编号'].astype(str).str.startswith(f'SJ{today}')]
            seq = len(today_records) + 1
        else:
            seq = 1
        
        return f"SJ{today}{seq:03d}"
    
    def create_dispatch(self, data: Dict) -> Dict:
        dispatch_id = self._generate_dispatch_id()
        
        dispatch_record = {
            '派单编号': dispatch_id,
            '客户名称': data.get('customer_name', ''),
            '客户标识': data.get('customer_id', ''),
            '客户属性': data.get('customer_attribute', ''),
            '派单原因': data.get('dispatch_reason', ''),
            '责任单位': data.get('responsibility_unit', ''),
            '客户经理': data.get('customer_manager', ''),
            '派单日期': datetime.now().strftime('%Y-%m-%d'),
            '反馈商机': ''
        }
        
        df = pd.read_excel(self.dispatch_file)
        new_row = pd.DataFrame([dispatch_record])
        df = pd.concat([df, new_row], ignore_index=True)
        df.to_excel(self.dispatch_file, index=False)
        
        return dispatch_record
    
    def get_all_dispatches(self) -> list:
        if not os.path.exists(self.dispatch_file):
            return []
        
        df = pd.read_excel(self.dispatch_file)
        return df.to_dict('records')
    
    def get_dispatch_by_id(self, dispatch_id: str) -> Optional[Dict]:
        if not os.path.exists(self.dispatch_file):
            return None
        
        df = pd.read_excel(self.dispatch_file)
        matches = df[df['派单编号'] == dispatch_id]
        
        if matches.empty:
            return None
        
        return matches.iloc[0].to_dict()
    
    def update_feedback(self, dispatch_id: str, feedback: str) -> bool:
        if not os.path.exists(self.dispatch_file):
            return False
        
        df = pd.read_excel(self.dispatch_file)
        idx = df[df['派单编号'] == dispatch_id].index
        
        if len(idx) == 0:
            return False
        
        df.loc[idx[0], '反馈商机'] = feedback
        df.to_excel(self.dispatch_file, index=False)
        return True
    
    def get_statistics(self) -> Dict:
        if not os.path.exists(self.dispatch_file):
            return {'total': 0, 'pending': 0, 'completed': 0}
        
        df = pd.read_excel(self.dispatch_file)
        total = len(df)
        pending = len(df[df['反馈商机'].isna() | (df['反馈商机'] == '')])
        completed = total - pending
        
        return {
            'total': total,
            'pending': pending,
            'completed': completed
        }
    
    def get_today_dispatches(self) -> list:
        if not os.path.exists(self.dispatch_file):
            return []
        
        today = datetime.now().strftime('%Y-%m-%d')
        df = pd.read_excel(self.dispatch_file)
        today_df = df[df['派单日期'] == today]
        
        return today_df.to_dict('records')


dispatch_service = DispatchService()
