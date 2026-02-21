import pandas as pd

df = pd.read_excel('企业归属v2601.xlsx')
print('列名:', df.columns.tolist())
print()
print('前10行数据:')
print(df.head(10).to_string())
print()
print('数据类型:')
print(df.dtypes)
